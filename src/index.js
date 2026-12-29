import { S3StorageService } from './s3.js'

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'

const toolOutput = {
  schema: { type: 'object', additionalProperties: true },
}

// Small local equivalent of dsh-tools' authoring helper: it produces the plain
// ToolDefinition consumed by ctx.tools.register without adding a runtime import.
function defineTool(options) {
  const properties = {}
  const required = []
  for (const [key, spec] of Object.entries(options.parameters || {})) {
    const { required: isRequired, ...rest } = spec
    properties[key] = rest
    if (isRequired === true) required.push(key)
  }
  return {
    name: options.name,
    description: options.description,
    parameters: { type: 'object', properties, ...(required.length ? { required } : {}), additionalProperties: false },
    output: { schema: options.output.schema, render: options.output.render },
    ...(options.isConcurrencySafe ? { isConcurrencySafe: options.isConcurrencySafe } : {}),
    execute: options.execute,
  }
}

function formatBytes(value) {
  const bytes = Number(value) || 0
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function modeLabel(mode) {
  return mode === 'public' ? '公开链接' : '签名临时链接'
}

function renderStatus(_args, value) {
  const lines = []
  lines.push(value.ready ? 'S3 存储已就绪，可以直接上传文件并生成链接。' : `S3 存储尚未就绪，缺少：${value.missing.join('、')}。`)
  lines.push(`存储桶：${value.config.bucket || '（未配置）'}`)
  lines.push(`Endpoint：${value.config.endpoint || '（AWS 官方默认地址）'}`)
  lines.push(`Region：${value.config.region}`)
  lines.push(`根目录前缀：${value.config.rootPrefix || '（存储桶根目录）'}`)
  lines.push(`公共访问地址：${value.config.publicBaseUrl || '（未配置，默认使用签名链接）'}`)
  lines.push(`默认链接模式：${value.config.defaultLinkMode}；默认签名有效期：${value.config.defaultExpiresSeconds} 秒`)
  lines.push(`凭据：${value.credentials.exists ? `已保存（Access Key ID: ${value.credentials.hint}）` : '未保存'}`)
  if (value.check) {
    lines.push(value.check.ok ? '连接测试：成功，存储桶可访问。' : `连接测试：失败 —— ${value.check.error}`)
  }
  return [{ type: 'text', text: lines.join('\n') }]
}

function renderUpload(_args, value) {
  const lines = []
  lines.push(`上传完成：共 ${value.uploadedCount} 个文件，总计 ${formatBytes(value.totalBytes)}；存储桶 ${value.bucket}。`)
  lines.push(`链接模式：${modeLabel(value.mode)}${value.expiresAt ? `，有效期至 ${value.expiresAt}` : ''}`)
  lines.push(`文件夹链接：${value.folder.url}`)
  if (value.folder.note) lines.push(`说明：${value.folder.note}`)
  lines.push('文件链接：')
  for (const file of value.files) {
    lines.push(`- ${file.key}（${formatBytes(file.size)}）`)
    lines.push(`  ${file.url}`)
  }
  lines.push(`请直接向用户给出上面的文件夹链接和需要的文件链接。相对对象名（已去掉根目录前缀）：`)
  for (const file of value.files) lines.push(`- ${file.key.slice(value.folder.key.length)}`)
  return [{ type: 'text', text: lines.join('\n') }]
}

function renderLink(_args, value) {
  const lines = []
  if (value.kind === 'file') {
    lines.push(`文件链接（${modeLabel(value.mode)}）：${value.key}`)
  } else {
    lines.push(`文件夹链接（${modeLabel(value.mode)}）：${value.key || '/'}`)
  }
  lines.push(`存储桶：${value.bucket}`)
  lines.push(`链接：${value.url}`)
  if (value.expiresAt) lines.push(`有效期至：${value.expiresAt}`)
  if (value.note) lines.push(`说明：${value.note}`)
  return [{ type: 'text', text: lines.join('\n') }]
}

function renderList(_args, value) {
  const lines = []
  lines.push(`存储桶 ${value.bucket}，前缀：${value.prefix || '（根目录）'}`)
  if (value.folders.length === 0 && value.files.length === 0) lines.push('没有找到文件夹或文件。')
  if (value.folders.length) {
    lines.push(`文件夹（${value.folders.length}）：`)
    for (const folder of value.folders) lines.push(`- ${folder}`)
  }
  if (value.files.length) {
    lines.push(`文件（${value.files.length}）：`)
    for (const file of value.files) lines.push(`- ${file.key}（${formatBytes(file.size)}${file.lastModified ? `，${file.lastModified}` : ''}）`)
  }
  if (value.isTruncated) lines.push(`结果已截断；更多结果请使用 nextToken：${value.nextToken}`)
  return [{ type: 'text', text: lines.join('\n') }]
}

function registerTools(ctx, service) {
  ctx.tools.register(defineTool({
    name: 's3_upload',
    description: 'Upload a local file or an entire local folder to the configured S3-compatible object storage bucket, then return shareable links for the uploaded files and for the containing folder. Use this when the user asks to upload, back up, or share a local file/folder and wants a URL. `path` is a path on the DSH host (absolute is safest). Optional `key`: for a file, an object key or a folder ending with `/`; for a folder, the destination directory prefix (when omitted, the local folder name is used). `linkMode`: `auto` uses the configured public base URL when present, otherwise presigned links; `public` requires a configured public base URL; `signed` generates temporary presigned links. A signed folder link returns S3 ListObjectsV2 XML (requires ListBucket); a public folder link requires public directory listing. Always report both the folder link and each uploaded file link to the user.',
    parameters: {
      path: { type: 'string', required: true, description: 'Local file or folder path to upload, on the DSH host filesystem. Absolute path is recommended.' },
      key: { type: 'string', description: 'Optional destination object key (for a single file) or destination folder prefix (for a folder or a key ending with `/`).' },
      linkMode: { type: 'string', enum: ['auto', 'public', 'signed'], description: 'Link type: auto (default), public, or signed temporary links.' },
      expiresIn: { type: 'integer', minimum: 60, maximum: 604800, description: 'Signed link lifetime in seconds. Defaults to the plugin setting.' },
    },
    output: {
      ...toolOutput,
      render: renderUpload,
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      return service.upload(args, exec?.signal)
    },
  }))

  ctx.tools.register(defineTool({
    name: 's3_get_link',
    description: 'Get a shareable URL for a file or a folder prefix that already exists in the configured S3-compatible bucket. Use this after listing or whenever the user asks for the link of an uploaded object/folder. `kind` defaults to file unless the key ends with `/` (or is empty), which means folder. `mode`: `auto` uses publicBaseUrl when configured, otherwise signed; `public` returns a stable public URL (requires publicBaseUrl and public read access); `signed` returns a temporary presigned URL. For folders, signed links return S3 ListObjectsV2 XML (requires ListBucket), not a web directory; prefer a public link for human-readable folder sharing when public access is configured.',
    parameters: {
      key: { type: 'string', description: 'Object key or folder prefix relative to the configured root prefix. Empty or ending with `/` means the folder itself.' },
      kind: { type: 'string', enum: ['auto', 'file', 'folder'], description: 'auto (default), file, or folder.' },
      mode: { type: 'string', enum: ['auto', 'public', 'signed'], description: 'Link type: auto (default), public, or signed.' },
      expiresIn: { type: 'integer', minimum: 60, maximum: 604800, description: 'Signed link lifetime in seconds. Defaults to the plugin setting.' },
    },
    output: {
      ...toolOutput,
      render: renderLink,
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      return service.getLink(args, exec?.signal)
    },
  }))

  ctx.tools.register(defineTool({
    name: 's3_list',
    description: 'List folders and files under a prefix in the configured S3-compatible bucket (S3 ListObjectsV2 with `/` delimiter). Use this to discover object keys before calling s3_get_link or to show the user what is stored. Prefixes and keys are relative to the configured root prefix. Use the returned nextToken with the same prefix to fetch the next page.',
    parameters: {
      prefix: { type: 'string', description: 'Optional object prefix / folder path relative to the configured root prefix. Include a trailing `/` for a folder.' },
      limit: { type: 'integer', minimum: 1, maximum: 1000, description: 'Maximum entries per page, default 200.' },
      nextToken: { type: 'string', description: 'Continuation token from a previous s3_list result.' },
    },
    output: {
      ...toolOutput,
      render: renderList,
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      return service.list(args, exec?.signal)
    },
  }))

  ctx.tools.register(defineTool({
    name: 's3_status',
    description: 'Check whether S3-compatible object storage is configured and ready in DSH (bucket, endpoint, root prefix, link defaults, and whether credentials are saved). Set check=true to also send a HeadBucket request to verify connectivity and permissions. Use this before s3_upload or s3_get_link when configuration or connectivity is uncertain; if it is not ready, tell the user to open Settings → S3 object storage (设置 → S3 对象存储).',
    parameters: {
      check: { type: 'boolean', description: 'Also test connectivity and bucket access with HeadBucket. Default false.' },
    },
    output: {
      ...toolOutput,
      render: renderStatus,
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      return service.getStatus(Boolean(args?.check), exec?.signal)
    },
  }))
}

export class S3StorageServiceWithTools extends S3StorageService {
  constructor(ctx, config = {}) {
    super(ctx, config)
    registerTools(ctx, this)
  }
}

// The DSH gateway discovers this single gateway-callable method from the
// prototype's own descriptor. Its only business parameter is `request`; the
// trailing native `signal` parameter is recognized as cancellation.
Object.defineProperty(S3StorageServiceWithTools.prototype, REMOTE_METHOD_DESCRIPTOR, {
  value: {
    version: 1,
    methods: [{ method: 'request', invocation: { kind: 'direct' } }],
  },
  enumerable: false,
  configurable: false,
  writable: false,
})

export default S3StorageServiceWithTools
