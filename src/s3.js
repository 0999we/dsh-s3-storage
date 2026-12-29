import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import {
  S3Client,
  HeadBucketCommand,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export const PACKAGE_NAME = 'dsh-s3-storage'
export const SERVICE_KEY = 's3Ops'
export const CREDENTIAL_KEY = 'dsh-s3-storage/default'
export const DEFAULT_REGION = 'us-east-1'
export const DEFAULT_EXPIRES = 3600

const MAX_CONFIG_LENGTH = 2048
const MAX_FILES = 5000
const SECRET_FIELDS = ['accessKeyId', 'secretAccessKey', 'sessionToken']

const MIME = {
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.ts': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.zip': 'application/zip',
  '.gz': 'application/gzip',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

function fail(message) {
  throw new Error(message)
}

function text(value, fallback = '') {
  if (value === undefined || value === null) return fallback
  return String(value).trim()
}

function hasControl(value) {
  return /[\u0000-\u001f\u007f]/.test(value)
}

export function normalizeBucket(value) {
  const bucket = text(value)
  if (!bucket) return ''
  if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket)) {
    fail('存储桶（Bucket）格式不正确：只能包含小写字母、数字、点和短横线，长度 3–63，且不能以点或短横线开头/结尾。')
  }
  if (bucket.includes('..') || /^\d+\.\d+\.\d+\.\d+$/.test(bucket)) {
    fail('存储桶（Bucket）名称不能包含连续的点，也不能是 IP 地址。')
  }
  return bucket
}

function validateEndpoint(value) {
  const raw = text(value)
  if (!raw) return ''
  if (raw.length > MAX_CONFIG_LENGTH) fail('Endpoint 太长。')
  let url
  try {
    url = new URL(raw)
  } catch {
    fail('Endpoint 格式不正确，需要以 http:// 或 https:// 开头的完整地址。')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') fail('Endpoint 只支持 http:// 或 https://。')
  if (url.username || url.password) fail('Endpoint 中不能包含用户名或密码；请把密钥填写在下方凭据区域。')
  if (url.search || url.hash) fail('Endpoint 不能包含查询参数（?）或锚点（#）。')
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
}

function validatePublicBaseUrl(value) {
  const raw = text(value)
  if (!raw) return ''
  if (raw.length > MAX_CONFIG_LENGTH) fail('公共访问地址太长。')
  let url
  try {
    url = new URL(raw)
  } catch {
    fail('公共访问地址格式不正确，需要以 https:// 或 http:// 开头的完整地址。')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') fail('公共访问地址只支持 https:// 或 http://。')
  if (url.username || url.password) fail('公共访问地址中不能包含用户名或密码。')
  if (url.search || url.hash) fail('公共访问地址不能包含查询参数（?）或锚点（#）。')
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
}

export function normalizePrefix(value, label = '根目录前缀') {
  let raw = text(value).replace(/\\/g, '/')
  if (!raw) return ''
  if (raw.startsWith('/')) fail(`${label}不能以 / 开头（它是存储桶内的相对目录）。`)
  if (hasControl(raw)) fail(`${label}不能包含控制字符。`)
  raw = raw.replace(/\/+$/, '')
  const parts = raw.split('/').filter(Boolean)
  if (parts.some(part => part === '.' || part === '..')) fail(`${label}不能包含 . 或 .. 路径段。`)
  return parts.join('/')
}

export function normalizeObjectKey(value, { allowEmpty = false, label = '对象名称或前缀' } = {}) {
  let raw = text(value).replace(/\\/g, '/')
  if (!raw) {
    if (allowEmpty) return ''
    fail(`${label}不能为空。`)
  }
  if (raw.startsWith('/')) fail(`${label}不能以 / 开头。`)
  if (hasControl(raw)) fail(`${label}不能包含控制字符。`)
  const trailing = raw.endsWith('/')
  const parts = raw.split('/').filter(Boolean)
  if (parts.some(part => part === '.' || part === '..')) fail(`${label}不能包含 . 或 .. 路径段。`)
  if (parts.length === 0) {
    if (allowEmpty) return ''
    fail(`${label}不能为空。`)
  }
  const key = parts.join('/')
  return trailing ? `${key}/` : key
}

export function normalizeConfig(raw = {}) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const bucket = normalizeBucket(source.bucket)
  const endpoint = validateEndpoint(source.endpoint)
  let region = text(source.region)
  if (!region) region = endpoint ? DEFAULT_REGION : DEFAULT_REGION
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(region)) fail('Region 格式不正确，例如 us-east-1、cn-hangzhou。')
  const rootPrefix = normalizePrefix(source.rootPrefix, '根目录前缀')
  const publicBaseUrl = validatePublicBaseUrl(source.publicBaseUrl)
  const forcePathStyle = source.forcePathStyle !== false
  let defaultExpiresSeconds = Number(source.defaultExpiresSeconds ?? DEFAULT_EXPIRES)
  if (!Number.isInteger(defaultExpiresSeconds) || defaultExpiresSeconds < 60 || defaultExpiresSeconds > 7 * 24 * 3600) {
    fail('默认链接有效期必须是 60 到 604800 之间的整数（秒）。')
  }
  const linkMode = ['auto', 'public', 'signed'].includes(source.defaultLinkMode) ? source.defaultLinkMode : 'auto'
  return { endpoint, region, bucket, rootPrefix, publicBaseUrl, forcePathStyle, defaultLinkMode: linkMode, defaultExpiresSeconds }
}

export function describeConfigError(raw = {}) {
  try {
    normalizeConfig(raw)
    return null
  } catch (error) {
    return error?.message || String(error)
  }
}

function normalizeCredentialStrings(input) {
  const accessKeyId = text(input?.accessKeyId)
  const secretAccessKey = text(input?.secretAccessKey)
  const sessionToken = text(input?.sessionToken)
  if (accessKeyId.length > 256) fail('Access Key ID 太长。')
  if (secretAccessKey.length > 1024) fail('Secret Access Key 太长。')
  if (sessionToken.length > 8192) fail('Session Token 太长。')
  if (hasControl(accessKeyId) || hasControl(secretAccessKey) || hasControl(sessionToken)) {
    fail('凭据中不能包含换行或控制字符。')
  }
  return { accessKeyId, secretAccessKey, sessionToken }
}

export function validateCredentialsInput(input) {
  const { accessKeyId, secretAccessKey, sessionToken } = normalizeCredentialStrings(input ?? {})
  if (!accessKeyId) fail('请填写 Access Key ID。')
  if (!secretAccessKey) fail('请填写 Secret Access Key。')
  return { accessKeyId, secretAccessKey, ...(sessionToken ? { sessionToken } : {}) }
}

function credentialStore(ctx) {
  const store = ctx.get('credentials') ?? ctx.credentials
  if (!store) fail('DSH 凭据服务不可用，无法读取或保存 S3 密钥。')
  return store
}

export async function readCredentials(ctx) {
  const store = credentialStore(ctx)
  let record
  try {
    record = await store.readRecord(CREDENTIAL_KEY)
  } catch (error) {
    fail(`读取已保存的 S3 密钥失败：${error?.message || error}`)
  }
  const payload = record && record.kind === 'grant' && record.payload && typeof record.payload === 'object' ? record.payload : null
  const v = normalizeCredentialStrings(payload ?? {})
  return { exists: Boolean(payload && v.accessKeyId && v.secretAccessKey), ...v }
}

export async function saveCredentials(ctx, input) {
  const store = credentialStore(ctx)
  const incoming = normalizeCredentialStrings(input ?? {})
  let existingRecord
  try {
    existingRecord = await store.readRecord(CREDENTIAL_KEY)
  } catch (error) {
    fail(`读取已保存的 S3 密钥失败：${error?.message || error}`)
  }
  const existing = existingRecord && existingRecord.kind === 'grant' && existingRecord.payload && typeof existingRecord.payload === 'object'
    ? normalizeCredentialStrings(existingRecord.payload)
    : { accessKeyId: '', secretAccessKey: '', sessionToken: '' }
  // Blank fields keep the saved value so the UI can let the user rotate just one
  // part of the credential without ever echoing the stored secret back.
  const validated = validateCredentialsInput({
    accessKeyId: incoming.accessKeyId || existing.accessKeyId,
    secretAccessKey: incoming.secretAccessKey || existing.secretAccessKey,
    sessionToken: incoming.sessionToken || existing.sessionToken,
  })
  try {
    await store.modifyRecord(CREDENTIAL_KEY, async () => ({ kind: 'grant', payload: validated }))
  } catch (error) {
    fail(`保存 S3 密钥失败：${error?.message || error}`)
  }
}

export async function clearCredentials(ctx) {
  const store = credentialStore(ctx)
  try {
    const existing = await store.readRecord(CREDENTIAL_KEY)
    if (existing) await store.deleteRecord(CREDENTIAL_KEY)
  } catch (error) {
    fail(`清除 S3 密钥失败：${error?.message || error}`)
  }
}

export function credentialHint(accessKeyId) {
  const value = text(accessKeyId)
  if (!value) return ''
  return value.length <= 4 ? '••••' : `${value.slice(0, 2)}••••${value.slice(-2)}`
}

export function readiness(config, creds) {
  const missing = []
  if (!config.bucket) missing.push('存储桶（Bucket）')
  if (!creds.exists) missing.push('Access Key ID / Secret Access Key')
  return { ready: missing.length === 0, missing }
}

export function buildStatus(config, creds, check) {
  const state = readiness(config, creds)
  const status = {
    config: {
      endpoint: config.endpoint,
      region: config.region,
      bucket: config.bucket,
      rootPrefix: config.rootPrefix,
      publicBaseUrl: config.publicBaseUrl,
      forcePathStyle: config.forcePathStyle,
      defaultLinkMode: config.defaultLinkMode,
      defaultExpiresSeconds: config.defaultExpiresSeconds,
    },
    credentials: {
      exists: creds.exists,
      hint: credentialHint(creds.accessKeyId),
      hasSessionToken: Boolean(creds.sessionToken),
    },
    ready: state.ready,
    missing: state.missing,
  }
  if (check) status.check = check
  return status
}

export function isAbortError(error) {
  return Boolean(error && (error.name === 'AbortError' || error.code === 'ABORT_ERR'))
}

export function friendlyS3Error(error) {
  if (!error) return '未知错误'
  if (isAbortError(error)) return '操作已取消。'
  const name = error.name || ''
  const code = error.Code || error.code || ''
  const status = error.$metadata?.httpStatusCode
  const detail = error.message || String(error)
  if (name === 'NoSuchBucket' || code === 'NoSuchBucket' || (status === 404 && /NoSuchBucket/i.test(detail))) {
    return '存储桶不存在，请检查 Bucket 配置。'
  }
  if (name === 'NoSuchKey' || code === 'NoSuchKey' || status === 404) {
    return '对象或路径不存在，请检查对象名称 / 目录前缀。'
  }
  if (name === 'InvalidAccessKeyId' || code === 'InvalidAccessKeyId') return 'Access Key ID 无效，请检查已保存的凭据。'
  if (name === 'SignatureDoesNotMatch' || code === 'SignatureDoesNotMatch') return '签名不匹配：请检查 Secret Access Key、Region、Endpoint 和路径样式设置。'
  if (name === 'AccessDenied' || code === 'AccessDenied' || status === 403) {
    return `访问被拒绝（403）：请检查密钥权限、Bucket 策略或 Endpoint / Region 配置。${detail ? `（${detail}）` : ''}`
  }
  if (name === 'PermanentRedirect' || name === 'AuthorizationHeaderMalformed' || status === 301 || status === 307 || status === 400) {
    return `请求被服务端拒绝或重定向，常见原因是 Region / Endpoint 配置错误：${detail}`
  }
  const networkCodes = new Set(['ENOTFOUND', 'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EHOSTUNREACH', 'EPROTO', 'DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN', 'CERT_HAS_EXPIRED'])
  if (networkCodes.has(code) || networkCodes.has(name)) {
    return `无法连接 S3 服务（${code || name}）：${detail}`
  }
  return detail || name || 'S3 请求失败'
}

export function credentialIdentity(creds) {
  return crypto.createHash('sha256').update(`${creds.accessKeyId}\u0000${creds.secretAccessKey}\u0000${creds.sessionToken || ''}`).digest('hex').slice(0, 24)
}

export function createS3Client(config, creds) {
  const options = {
    region: config.region || DEFAULT_REGION,
    credentials: {
      accessKeyId: creds.accessKeyId,
      secretAccessKey: creds.secretAccessKey,
      ...(creds.sessionToken ? { sessionToken: creds.sessionToken } : {}),
    },
    forcePathStyle: config.forcePathStyle !== false,
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    maxAttempts: 3,
  }
  if (config.endpoint) options.endpoint = config.endpoint
  return new S3Client(options)
}

function encodeKeyPath(key) {
  return key.split('/').map(part => encodeURIComponent(part)).join('/')
}

function publicUrlFor(base, key) {
  return `${base}/${encodeKeyPath(key)}`
}

export function resolveLinkMode(requested, config) {
  const mode = requested && requested !== 'auto' ? requested : config.defaultLinkMode
  if (mode === 'public') {
    if (!config.publicBaseUrl) fail('选择了公开链接，但尚未配置「公共访问地址」。请在插件设置里填写，或改用签名链接 / auto。')
    return 'public'
  }
  if (mode === 'signed') return 'signed'
  return config.publicBaseUrl ? 'public' : 'signed'
}

function resolveExpires(requested, config) {
  const value = requested === undefined || requested === null ? config.defaultExpiresSeconds : Number(requested)
  if (!Number.isInteger(value) || value < 60 || value > 7 * 24 * 3600) {
    fail('签名链接有效期必须是 60 到 604800 之间的整数（秒）。')
  }
  return value
}

function contentDisposition(filename) {
  const fallback = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_') || 'download'
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`
}

async function signedGetUrl(client, bucket, key, expiresIn, filename) {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    ...(filename ? { ResponseContentDisposition: contentDisposition(filename) } : {}),
  })
  return getSignedUrl(client, command, { expiresIn })
}

async function signedListUrl(client, bucket, prefix, expiresIn) {
  const command = new ListObjectsV2Command({
    Bucket: bucket,
    ...(prefix ? { Prefix: prefix } : {}),
  })
  return getSignedUrl(client, command, { expiresIn })
}

function folderLabel(key, bucket) {
  const clean = key.replace(/\/+$/, '')
  return clean ? clean.split('/').pop() : bucket
}

async function folderLink({ config, client, fullKey, mode, expiresIn, expiresAt, signal, verify }) {
  const normalizedFull = fullKey && !fullKey.endsWith('/') ? `${fullKey}/` : fullKey
  if (mode === 'public') {
    return {
      kind: 'folder',
      key: normalizedFull,
      mode: 'public',
      url: publicUrlFor(config.publicBaseUrl, normalizedFull),
      expiresAt: null,
    }
  }
  if (verify) {
    try {
      const result = await client.send(new ListObjectsV2Command({ Bucket: config.bucket, Prefix: normalizedFull, MaxKeys: 1 }), { abortSignal: signal })
      const exists = Boolean(result.KeyCount || (result.Contents && result.Contents.length) || (result.CommonPrefixes && result.CommonPrefixes.length))
      if (!exists) fail(`文件夹不存在或为空：${normalizedFull || '/'}`)
    } catch (error) {
      if (isAbortError(error)) fail(friendlyS3Error(error))
      const message = error?.message || ''
      if (/文件夹不存在或为空/.test(message)) throw error
      fail(`无法确认文件夹是否存在：${friendlyS3Error(error)}。如果该账号没有 ListBucket 权限，请直接上传或改用已知的目录前缀。`)
    }
  }
  // A presigned GetObject on a prefix ending with "/" would only work when a
  // zero-byte folder marker object exists, which we do not create. Sign a
  // ListObjectsV2 request instead so the URL always returns the folder listing.
  const url = await signedListUrl(client, config.bucket, normalizedFull, expiresIn)
  return {
    kind: 'folder',
    key: normalizedFull,
    mode: 'signed',
    url,
    expiresAt,
    note: '签名文件夹链接指向 S3 ListObjectsV2 列表（XML，需要 ListBucket 权限），不是网页目录。需要友好展示请配置公共访问地址并开启静态网站目录索引。',
  }
}

function safeRoot(root) {
  return root ? `${root}/` : ''
}

export async function planUpload(config, localPath, requestedKey) {
  const rawPath = text(localPath)
  if (!rawPath) fail('请提供要上传的本地文件或文件夹路径（path）。')
  const absolute = path.resolve(rawPath)
  let stat
  try {
    stat = await fsp.lstat(absolute)
  } catch {
    fail(`找不到本地路径：${absolute}`)
  }
  if (stat.isSymbolicLink()) fail('暂不支持上传符号链接，请传入链接指向的真实文件或文件夹。')
  const rootSlash = safeRoot(config.rootPrefix)
  const rawKey = text(requestedKey)
  if (stat.isFile()) {
    const fileName = path.basename(absolute)
    let key
    let folderRel
    if (!rawKey) {
      key = fileName
      folderRel = ''
    } else {
      const normalized = normalizeObjectKey(rawKey, { label: '对象名称或目标目录' })
      if (normalized.endsWith('/')) {
        folderRel = normalized
        key = `${normalized}${fileName}`
      } else {
        key = normalized
        const slash = normalized.lastIndexOf('/')
        folderRel = slash >= 0 ? normalized.slice(0, slash + 1) : ''
      }
    }
    return {
      kind: 'file',
      localPath: absolute,
      label: fileName,
      folderRel,
      items: [{ path: absolute, relativePath: fileName, key, size: stat.size }],
    }
  }
  if (!stat.isDirectory()) fail(`不支持的本地路径类型：${absolute}`)
  const baseName = path.basename(absolute) || 'folder'
  let folderRel
  if (!rawKey) {
    folderRel = `${normalizeObjectKey(baseName, { label: '文件夹名称' }).replace(/\/+$/, '')}/`
  } else {
    const normalized = normalizeObjectKey(rawKey, { label: '目标目录前缀' }).replace(/\/+$/, '')
    folderRel = normalized ? `${normalized}/` : ''
  }
  if (!folderRel) fail('上传文件夹时必须指定非空的 key 作为目标目录前缀。')
  const items = []
  let totalBytes = 0
  async function walk(directory, relativeDir) {
    const entries = await fsp.readdir(directory, { withFileTypes: true })
    entries.sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name)
      const relative = relativeDir ? `${relativeDir}/${entry.name}` : entry.name
      const info = await fsp.lstat(entryPath)
      if (info.isSymbolicLink()) fail(`暂不支持上传符号链接：${entryPath}`)
      if (info.isDirectory()) {
        await walk(entryPath, relative)
      } else if (info.isFile()) {
        if (items.length >= MAX_FILES) fail(`文件数量超过上限 ${MAX_FILES}，请分成多个文件夹上传。`)
        const key = `${folderRel}${normalizeObjectKey(relative, { label: '相对文件路径' })}`
        items.push({ path: entryPath, relativePath: relative, key, size: info.size })
        totalBytes += info.size
      }
    }
  }
  await walk(absolute, '')
  if (items.length === 0) fail(`文件夹为空，没有可上传的文件：${absolute}`)
  return { kind: 'folder', localPath: absolute, label: baseName, folderRel, items, totalBytes }
}

export class S3StorageService {
  static inject = ['tools', 'credentials']

  constructor(ctx, config = {}) {
    this.hostCtx = ctx
    this.config = normalizeConfig(config)
    this.clientIdentity = null
    this.client = null
    // Register through the host's context instead of extending a private copy
    // of Cordis's Service class. Bundling our own Cordis copy would use a
    // different set of symbols and fail to register on the host context.
    if (typeof ctx.provide === 'function') {
      ctx.provide(SERVICE_KEY, this)
    }
    // DSH's gateway discovers source-mode Remote methods from this binding.
    // Keep the same frozen { service, serviceKey, namespace } shape produced
    // by @deepseek-ai/dsh-typert-protocol's bindTypertRemote helper.
    this.typertRemote = Object.freeze({ service: this, serviceKey: SERVICE_KEY, namespace: SERVICE_KEY })
    if (typeof ctx.on === 'function') {
      ctx.on('dispose', () => { void this.dispose() })
    }
  }

  async connection() {
    const creds = await readCredentials(this.hostCtx)
    const state = readiness(this.config, creds)
    if (!state.ready) fail(`S3 存储尚未配置完整，缺少：${state.missing.join('、')}。请在「设置 → S3 对象存储」中完成配置。`)
    const identity = credentialIdentity(creds)
    const cacheKey = JSON.stringify([this.config, identity])
    if (!this.client || this.clientIdentity !== cacheKey) {
      if (this.client) {
        try { this.client.destroy() } catch { /* ignore */ }
      }
      this.client = createS3Client(this.config, creds)
      this.clientIdentity = cacheKey
    }
    return { config: this.config, creds, client: this.client, identity: cacheKey }
  }

  async dispose() {
    if (this.client) {
      try { this.client.destroy() } catch { /* ignore */ }
      this.client = null
      this.clientIdentity = null
    }
  }

  async request(request, signal) {
    const payload = request
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) fail('请求格式不正确。')
    const action = payload.action
    switch (action) {
      case 'status':
        return this.getStatus(Boolean(payload.check), signal)
      case 'config.save':
        return this.saveConfig(payload.config, payload)
      case 'credentials.save':
        return this.saveCredentials(payload.credentials ?? payload)
      case 'credentials.clear':
        return this.clearCredentials()
      case 'test':
        return this.testConnection(signal)
      case 'upload':
        return this.upload(payload, signal)
      case 'link':
        return this.getLink(payload, signal)
      case 'list':
        return this.list(payload, signal)
      default:
        fail(`未知操作：${String(action || '')}`)
    }
  }

  async getStatus(check = false, signal) {
    const creds = await readCredentials(this.hostCtx)
    let checkResult
    if (check) {
      const state = readiness(this.config, creds)
      if (!state.ready) {
        checkResult = { ok: false, error: `配置尚未完成，缺少：${state.missing.join('、')}` }
      } else {
        const client = createS3Client(this.config, creds)
        try {
          await client.send(new HeadBucketCommand({ Bucket: this.config.bucket }), { abortSignal: signal })
          checkResult = { ok: true }
        } catch (error) {
          checkResult = { ok: false, error: friendlyS3Error(error) }
        } finally {
          try { client.destroy() } catch { /* ignore */ }
        }
      }
    }
    return buildStatus(this.config, creds, checkResult)
  }

  async saveConfig(patch, legacy) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) fail('配置内容格式不正确。')
    const entry = this.hostCtx.fiber?.entry
    const editor = this.hostCtx.get('configEditor')
    if (!entry || !editor || typeof editor.edit !== 'function') fail('当前 DSH 环境不支持从界面保存插件配置（configEditor 不可用）。')
    const credsBefore = await readCredentials(this.hostCtx)
    const currentRaw = legacy && typeof legacy === 'object' && legacy.endpoint !== undefined ? legacy : (entry.config ?? this.config)
    const allowed = ['endpoint', 'region', 'bucket', 'rootPrefix', 'publicBaseUrl', 'forcePathStyle', 'defaultLinkMode', 'defaultExpiresSeconds']
    const merged = { ...currentRaw }
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) merged[key] = patch[key]
    }
    const normalized = normalizeConfig(merged)
    const saved = { ...merged }
    await editor.edit(entry, () => saved)
    return buildStatus(normalized, credsBefore)
  }

  async saveCredentials(input) {
    await saveCredentials(this.hostCtx, input)
    return this.getStatus(false)
  }

  async clearCredentials() {
    await clearCredentials(this.hostCtx)
    return this.getStatus(false)
  }

  async testConnection(signal) {
    const { config, client } = await this.connection()
    try {
      await client.send(new HeadBucketCommand({ Bucket: config.bucket }), { abortSignal: signal })
      return { ok: true, bucket: config.bucket, endpoint: config.endpoint || null, region: config.region, message: '连接成功，存储桶可访问。' }
    } catch (error) {
      fail(friendlyS3Error(error))
    }
  }

  async upload(args = {}, signal) {
    const { config, client } = await this.connection()
    const expiresIn = resolveExpires(args.expiresIn, config)
    const mode = resolveLinkMode(args.linkMode, config)
    const plan = await planUpload(config, args.path, args.key)
    const expiresAt = mode === 'signed' ? new Date(Date.now() + expiresIn * 1000).toISOString() : null
    const rootSlash = safeRoot(config.rootPrefix)
    const uploaded = []
    let current = null
    try {
      for (const item of plan.items) {
        if (signal?.aborted) fail('操作已取消。')
        current = item
        const fullKey = `${rootSlash}${item.key}`
        const ext = path.extname(item.relativePath).toLowerCase()
        const command = new PutObjectCommand({
          Bucket: config.bucket,
          Key: fullKey,
          Body: fs.createReadStream(item.path),
          ContentLength: item.size,
          ContentType: MIME[ext] || 'application/octet-stream',
        })
        await client.send(command, { abortSignal: signal })
        uploaded.push({ key: fullKey, relativeKey: item.key, relativePath: item.relativePath, size: item.size })
      }
    } catch (error) {
      try { if (current) { /* stream is owned by the failed SDK request */ } } catch { /* ignore */ }
      fail(`上传失败${current ? `（${current.key}）` : ''}：${friendlyS3Error(error)}`)
    }
    const folderFullKey = `${rootSlash}${plan.folderRel}`
    const folder = await folderLink({
      config, client, fullKey: folderFullKey, mode, expiresIn, expiresAt, signal, verify: false,
    })
    const files = []
    for (const entry of uploaded) {
      const name = path.posix.basename(entry.key) || 'download'
      const url = mode === 'public'
        ? publicUrlFor(config.publicBaseUrl, entry.key)
        : await signedGetUrl(client, config.bucket, entry.key, expiresIn, name)
      files.push({ key: entry.key, name, size: entry.size, url })
    }
    return {
      ok: true,
      bucket: config.bucket,
      mode,
      expiresAt,
      uploadedCount: files.length,
      totalBytes: files.reduce((sum, file) => sum + file.size, 0),
      kind: plan.kind,
      folder,
      files,
      ...(plan.kind === 'folder' ? { localFolder: plan.label } : { localFile: plan.label }),
    }
  }

  async getLink(args = {}, signal) {
    const { config, client } = await this.connection()
    const requested = normalizeObjectKey(args.key, { allowEmpty: true, label: '对象名称或目录前缀' })
    const rootSlash = safeRoot(config.rootPrefix)
    const mode = resolveLinkMode(args.mode ?? args.linkMode, config)
    const expiresIn = resolveExpires(args.expiresIn, config)
    const expiresAt = mode === 'signed' ? new Date(Date.now() + expiresIn * 1000).toISOString() : null
    let kind = args.kind && args.kind !== 'auto' ? args.kind : undefined
    if (!kind) kind = requested === '' || requested.endsWith('/') ? 'folder' : 'file'
    if (kind !== 'file' && kind !== 'folder') fail('链接类型只能是 auto、file 或 folder。')
    if (kind === 'file') {
      if (!requested || requested.endsWith('/')) fail('文件链接需要提供具体的对象名称（不要以 / 结尾）。')
      const fullKey = `${rootSlash}${requested}`
      const name = path.posix.basename(fullKey) || 'download'
      const url = mode === 'public'
        ? publicUrlFor(config.publicBaseUrl, fullKey)
        : await signedGetUrl(client, config.bucket, fullKey, expiresIn, name)
      return { ok: true, kind: 'file', bucket: config.bucket, key: fullKey, mode, url, expiresAt, size: null }
    }
    const fullFolder = `${rootSlash}${requested}`
    const normalizedFull = fullFolder && !fullFolder.endsWith('/') ? `${fullFolder}/` : fullFolder
    const folder = await folderLink({
      config, client, fullKey: normalizedFull, mode, expiresIn, expiresAt, signal, verify: mode === 'signed',
    })
    return { ok: true, bucket: config.bucket, ...folder }
  }

  async list(args = {}, signal) {
    const { config, client } = await this.connection()
    const prefix = normalizeObjectKey(args.prefix, { allowEmpty: true, label: '目录前缀' })
    const rootSlash = safeRoot(config.rootPrefix)
    const fullPrefix = `${rootSlash}${prefix}`
    let limit = args.limit === undefined || args.limit === null ? 200 : Number(args.limit)
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) fail('limit 必须是 1 到 1000 之间的整数。')
    const token = args.nextToken ? String(args.nextToken) : undefined
    let result
    try {
      result = await client.send(new ListObjectsV2Command({
        Bucket: config.bucket,
        Prefix: fullPrefix || undefined,
        Delimiter: '/',
        MaxKeys: limit,
        ContinuationToken: token,
      }), { abortSignal: signal })
    } catch (error) {
      fail(friendlyS3Error(error))
    }
    const stripRoot = key => {
      if (!key) return ''
      if (rootSlash && key.startsWith(rootSlash)) return key.slice(rootSlash.length)
      if (rootSlash) return key
      return key
    }
    const folders = (result.CommonPrefixes || [])
      .map(entry => stripRoot(entry.Prefix))
      .filter(Boolean)
    const files = (result.Contents || [])
      .filter(entry => entry.Key && !(entry.Key === fullPrefix && fullPrefix.endsWith('/')))
      .map(entry => ({
        key: stripRoot(entry.Key),
        name: path.posix.basename(entry.Key),
        size: Number(entry.Size ?? 0),
        lastModified: entry.LastModified ? new Date(entry.LastModified).toISOString() : null,
      }))
    return {
      ok: true,
      bucket: config.bucket,
      prefix,
      folders,
      files,
      isTruncated: Boolean(result.IsTruncated),
      nextToken: result.NextContinuationToken || null,
    }
  }
}
