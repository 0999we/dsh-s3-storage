import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Context } from 'cordis'
import S3Plugin, { S3StorageServiceWithTools } from '../src/index.js'
import {
  CREDENTIAL_KEY,
  buildStatus,
  clearCredentials,
  normalizeBucket,
  normalizeConfig,
  normalizeObjectKey,
  normalizePrefix,
  planUpload,
  readCredentials,
  resolveLinkMode,
  saveCredentials,
  validateCredentialsInput,
} from '../src/s3.js'

const BUCKET = 'demo-bucket'
const REMOTE = '@deepseek-ai/dsh-typert-protocol/remote-methods'

function xmlEscape(value) {
  return String(value).replace(/[<>&'"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[ch]))
}

function sendXml(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/xml')
  res.end(`<?xml version="1.0" encoding="UTF-8"?>${body}`)
}

function sendS3Error(res, status, code, message) {
  sendXml(res, status, `<Error><Code>${code}</Code><Message>${xmlEscape(message)}</Message><RequestId>test-request</RequestId></Error>`)
}

async function startMockS3() {
  const objects = new Map()
  const requests = []
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1')
      const rawSegments = url.pathname.split('/').slice(1)
      const bucket = decodeURIComponent(rawSegments[0] || '')
      const key = rawSegments.slice(1).map(decodeURIComponent).join('/')
      requests.push({ method: req.method, path: url.pathname, key, query: Object.fromEntries(url.searchParams), headers: { ...req.headers } })
      if (bucket !== BUCKET) {
        sendS3Error(res, 404, 'NoSuchBucket', `bucket ${bucket} does not exist`)
        return
      }
      if (req.method === 'HEAD') {
        res.statusCode = 200
        res.end()
        return
      }
      if (req.method === 'PUT') {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        if (!key) {
          sendS3Error(res, 400, 'InvalidArgument', 'empty key')
          return
        }
        const body = Buffer.concat(chunks)
        objects.set(key, { body, contentType: req.headers['content-type'] || 'application/octet-stream', modified: new Date() })
        res.setHeader('ETag', '"mock-etag"')
        res.statusCode = 200
        res.end()
        return
      }
      if (req.method === 'GET' && url.searchParams.get('list-type') === '2') {
        const prefix = url.searchParams.get('prefix') || ''
        const delimiter = url.searchParams.get('delimiter') || ''
        const maxKeys = Number(url.searchParams.get('max-keys') || '1000')
        const offset = Number(url.searchParams.get('continuation-token') || '0')
        const folderSet = new Set()
        const entries = []
        for (const objectKey of [...objects.keys()].sort()) {
          if (!objectKey.startsWith(prefix)) continue
          if (delimiter) {
            const rest = objectKey.slice(prefix.length)
            const index = rest.indexOf(delimiter)
            if (index >= 0) {
              const folder = prefix + rest.slice(0, index + 1)
              if (!folderSet.has(folder)) {
                folderSet.add(folder)
                entries.push({ sort: folder, folder })
              }
              continue
            }
          }
          entries.push({ sort: objectKey, objectKey })
        }
        entries.sort((a, b) => a.sort.localeCompare(b.sort))
        const page = entries.slice(offset, offset + maxKeys)
        const truncated = offset + page.length < entries.length
        const contents = page.filter(entry => entry.objectKey).map(entry => {
          const object = objects.get(entry.objectKey)
          return `<Contents><Key>${xmlEscape(entry.objectKey)}</Key><LastModified>${object.modified.toISOString()}</LastModified><ETag>&quot;mock-etag&quot;</ETag><Size>${object.body.length}</Size><StorageClass>STANDARD</StorageClass></Contents>`
        }).join('')
        const commonPrefixes = page.filter(entry => entry.folder).map(entry => `<CommonPrefixes><Prefix>${xmlEscape(entry.folder)}</Prefix></CommonPrefixes>`).join('')
        const next = truncated ? `<NextContinuationToken>${offset + page.length}</NextContinuationToken>` : ''
        sendXml(res, 200, `<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Name>${BUCKET}</Name><Prefix>${xmlEscape(prefix)}</Prefix><KeyCount>${page.length}</KeyCount><MaxKeys>${maxKeys}</MaxKeys><Delimiter>${xmlEscape(delimiter)}</Delimiter><IsTruncated>${truncated}</IsTruncated>${contents}${commonPrefixes}${next}</ListBucketResult>`)
        return
      }
      if (req.method === 'GET') {
        const object = objects.get(key)
        if (!object) {
          sendS3Error(res, 404, 'NoSuchKey', `key ${key} does not exist`)
          return
        }
        res.setHeader('Content-Type', object.contentType)
        res.statusCode = 200
        res.end(object.body)
        return
      }
      sendS3Error(res, 405, 'MethodNotAllowed', `${req.method} not supported`)
    } catch (error) {
      sendS3Error(res, 500, 'InternalError', error?.stack || String(error))
    }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  return {
    objects,
    requests,
    endpoint: `http://127.0.0.1:${address.port}`,
    close: () => new Promise(resolve => server.close(resolve)),
  }
}

class MemoryCredentialStore {
  constructor() { this.records = new Map() }
  async readRecord(key) { return this.records.get(key) }
  async modifyRecord(key, updater) {
    const next = await updater(this.records.get(key))
    this.records.set(key, next)
    return next
  }
  async deleteRecord(key) { this.records.delete(key) }
}

function createHarness(endpoint, overrides = {}) {
  const store = new MemoryCredentialStore()
  const ctx = new Context()
  const tools = []
  ctx.provide('tools', { register(tool) { tools.push(tool); return () => {} } })
  ctx.provide('credentials', store)
  const svc = new S3Plugin(ctx, {
    endpoint,
    region: 'us-east-1',
    bucket: BUCKET,
    rootPrefix: '',
    publicBaseUrl: '',
    forcePathStyle: true,
    defaultLinkMode: 'auto',
    defaultExpiresSeconds: 3600,
    ...overrides,
  })
  const entry = { config: { ...svc.config } }
  const editor = {
    async edit(target, compose) {
      const saved = await compose(target.config)
      target.config = saved
      return saved
    },
  }
  svc.hostCtx = {
    fiber: { entry },
    get(name) {
      if (name === 'credentials') return store
      if (name === 'configEditor') return editor
      return ctx.get(name)
    },
  }
  return { ctx, store, tools, svc, entry, editor }
}

test('configuration, path and link-mode validation', () => {
  assert.equal(normalizeBucket('my-bucket'), 'my-bucket')
  assert.throws(() => normalizeBucket('Bad_Bucket'), /Bucket/)
  assert.throws(() => normalizeBucket('a..b'), /连续的点/)
  assert.throws(() => normalizeBucket('192.168.1.1'), /IP/)
  assert.equal(normalizePrefix('a/b///'), 'a/b')
  assert.throws(() => normalizePrefix('/a'), /不能以 \/ 开头/)
  assert.throws(() => normalizePrefix('a/../b'), /\.\./)
  assert.equal(normalizeObjectKey('a//b/', { allowEmpty: true }), 'a/b/')
  assert.equal(normalizeObjectKey('   ', { allowEmpty: true }), '')
  assert.throws(() => normalizeObjectKey('../secret'), /\.\./)
  assert.throws(() => normalizeObjectKey('a\u0000b'), /控制字符/)

  const defaults = normalizeConfig({ bucket: 'demo-bucket' })
  assert.equal(defaults.endpoint, '')
  assert.equal(defaults.region, 'us-east-1')
  assert.equal(defaults.forcePathStyle, true)
  assert.equal(defaults.defaultLinkMode, 'auto')
  assert.equal(defaults.defaultExpiresSeconds, 3600)
  assert.equal(normalizeConfig({ bucket: 'demo-bucket', endpoint: 'https://S3.Example.com/base/' }).endpoint, 'https://s3.example.com/base')
  assert.throws(() => normalizeConfig({ bucket: 'demo-bucket', defaultExpiresSeconds: 30 }), /60 到 604800/)
  assert.throws(() => normalizeConfig({ bucket: 'demo-bucket', endpoint: 'ftp://example.com' }), /http/)
  assert.throws(() => normalizeConfig({ bucket: 'demo-bucket', publicBaseUrl: 'https://user:pass@example.com' }), /用户名或密码/)

  assert.equal(resolveLinkMode('auto', { publicBaseUrl: '', defaultLinkMode: 'auto' }), 'signed')
  assert.equal(resolveLinkMode('auto', { publicBaseUrl: 'https://cdn.example.com', defaultLinkMode: 'auto' }), 'public')
  assert.equal(resolveLinkMode('auto', { publicBaseUrl: 'https://cdn.example.com', defaultLinkMode: 'signed' }), 'signed')
  assert.equal(resolveLinkMode('signed', { publicBaseUrl: 'https://cdn.example.com', defaultLinkMode: 'public' }), 'signed')
  assert.equal(resolveLinkMode('public', { publicBaseUrl: 'https://cdn.example.com', defaultLinkMode: 'signed' }), 'public')
  assert.throws(() => resolveLinkMode('public', { publicBaseUrl: '', defaultLinkMode: 'auto' }), /公共访问地址/)

  assert.throws(() => validateCredentialsInput({ accessKeyId: 'abc', secretAccessKey: '' }), /Secret Access Key/)
  assert.throws(() => validateCredentialsInput({ accessKeyId: '', secretAccessKey: 'xyz' }), /Access Key ID/)
  assert.deepEqual(validateCredentialsInput({ accessKeyId: ' abc ', secretAccessKey: ' xyz ', sessionToken: '' }), { accessKeyId: 'abc', secretAccessKey: 'xyz' })
})

test('upload planning maps local files and folders to object keys', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-s3-plan-'))
  try {
    const singlePath = path.join(directory, 'single.txt')
    const folderPath = path.join(directory, 'bundle')
    const emptyPath = path.join(directory, 'empty')
    await fs.writeFile(singlePath, 'single')
    await fs.mkdir(path.join(folderPath, 'sub'), { recursive: true })
    await fs.writeFile(path.join(folderPath, 'a.txt'), 'alpha')
    await fs.writeFile(path.join(folderPath, 'sub', 'b.json'), '{}')
    await fs.mkdir(emptyPath)
    const config = normalizeConfig({ bucket: BUCKET, rootPrefix: 'team/uploads' })

    const direct = await planUpload(config, singlePath)
    assert.equal(direct.kind, 'file')
    assert.equal(direct.folderRel, '')
    assert.deepEqual(direct.items.map(item => item.key), ['single.txt'])

    const intoFolder = await planUpload(config, singlePath, 'notes/')
    assert.equal(intoFolder.folderRel, 'notes/')
    assert.deepEqual(intoFolder.items.map(item => item.key), ['notes/single.txt'])

    const renamed = await planUpload(config, singlePath, 'custom/name.md')
    assert.equal(renamed.folderRel, 'custom/')
    assert.deepEqual(renamed.items.map(item => item.key), ['custom/name.md'])

    const folder = await planUpload(config, folderPath)
    assert.equal(folder.kind, 'folder')
    assert.equal(folder.folderRel, 'bundle/')
    assert.deepEqual(folder.items.map(item => item.key).sort(), ['bundle/a.txt', 'bundle/sub/b.json'])
    assert.deepEqual(folder.items.map(item => item.relativePath).sort(), ['a.txt', 'sub/b.json'])
    assert.equal(folder.totalBytes, 7)

    const folderWithKey = await planUpload(config, folderPath, 'archive/drop/')
    assert.equal(folderWithKey.folderRel, 'archive/drop/')
    assert.deepEqual(folderWithKey.items.map(item => item.key).sort(), ['archive/drop/a.txt', 'archive/drop/sub/b.json'])

    await assert.rejects(() => planUpload(config, path.join(directory, 'missing.txt')), /找不到本地路径/)
    await assert.rejects(() => planUpload(config, emptyPath), /文件夹为空/)
  } finally {
    await fs.rm(directory, { recursive: true, force: true })
  }
})

test('credential store keeps secrets out of status and supports partial updates', async () => {
  const store = new MemoryCredentialStore()
  const host = { get(name) { return name === 'credentials' ? store : undefined } }
  await assert.rejects(() => saveCredentials(host, { accessKeyId: 'AKIA123', secretAccessKey: '' }), /Secret Access Key/)
  await saveCredentials(host, { accessKeyId: 'AKIA123', secretAccessKey: 'secret-one' })
  let creds = await readCredentials(host)
  assert.equal(creds.exists, true)
  assert.equal(creds.accessKeyId, 'AKIA123')
  assert.equal(creds.secretAccessKey, 'secret-one')
  assert.equal((await store.readRecord(CREDENTIAL_KEY)).kind, 'grant')

  await saveCredentials(host, { accessKeyId: '', secretAccessKey: 'secret-two' })
  creds = await readCredentials(host)
  assert.equal(creds.accessKeyId, 'AKIA123')
  assert.equal(creds.secretAccessKey, 'secret-two')
  assert.equal(creds.sessionToken, '')

  const config = normalizeConfig({ bucket: BUCKET, endpoint: 'https://s3.example.com' })
  const status = buildStatus(config, creds)
  assert.equal(status.ready, true)
  assert.equal(status.credentials.exists, true)
  assert.equal(status.credentials.hint, 'AK••••23')
  assert.equal('accessKeyId' in status.credentials, false)
  assert.equal('secretAccessKey' in status.credentials, false)
  assert.equal(JSON.stringify(status).includes('secret-two'), false)
  assert.equal(JSON.stringify(status).includes('AKIA123'), false)

  await clearCredentials(host)
  creds = await readCredentials(host)
  assert.equal(creds.exists, false)
})

test('settings RPC, tools, uploads, signed links and listing work against a mock S3', async () => {
  const s3Server = await startMockS3()
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-s3-e2e-'))
  const harness = createHarness(s3Server.endpoint, {
    rootPrefix: 'team/uploads',
    publicBaseUrl: 'https://cdn.example.test/assets',
    defaultLinkMode: 'auto',
    defaultExpiresSeconds: 900,
  })
  const { svc, tools, entry } = harness
  const req = payload => svc.request(payload)
  try {
    const singlePath = path.join(temp, 'single.txt')
    const singleBody = 'hello from the DSH S3 plugin\n'
    await fs.writeFile(singlePath, singleBody)
    const folderPath = path.join(temp, 'bundle')
    await fs.mkdir(path.join(folderPath, 'nested'), { recursive: true })
    await fs.writeFile(path.join(folderPath, 'alpha.txt'), 'alpha')
    await fs.writeFile(path.join(folderPath, 'nested', 'notes.md'), '# note')
    await fs.writeFile(path.join(folderPath, 'nested', '空 格.txt'), 'unicode name content')

    assert.deepEqual(tools.map(tool => tool.name), ['s3_upload', 's3_get_link', 's3_list', 's3_status'])
    const uploadTool = tools[0]
    assert.deepEqual(uploadTool.parameters.required, ['path'])
    assert.equal(uploadTool.parameters.additionalProperties, false)
    assert.equal(uploadTool.parameters.properties.path.type, 'string')
    const descriptor = Object.getOwnPropertyDescriptor(S3StorageServiceWithTools.prototype, REMOTE)
    assert.deepEqual(descriptor.value, { version: 1, methods: [{ method: 'request', invocation: { kind: 'direct' } }] })

    let status = await req({ action: 'status' })
    assert.equal(status.ready, false)
    assert.equal(status.config.rootPrefix, 'team/uploads')
    assert.equal(status.config.publicBaseUrl, 'https://cdn.example.test/assets')
    assert.equal(status.credentials.exists, false)
    await assert.rejects(() => req({ action: 'test' }), /尚未配置完整/)
    await assert.rejects(() => req({ action: 'upload', path: singlePath }), /尚未配置完整/)
    await assert.rejects(() => req({ action: 'unknown' }), /未知操作/)
    await assert.rejects(() => req(null), /请求格式不正确/)

    const beforeInvalid = JSON.stringify(entry.config)
    await assert.rejects(() => req({ action: 'config.save', config: { ...svc.config, defaultExpiresSeconds: 5 } }), /60 到 604800/)
    assert.equal(JSON.stringify(entry.config), beforeInvalid)

    status = await req({
      action: 'config.save',
      config: { ...svc.config, rootPrefix: 'team/uploads/', defaultExpiresSeconds: 1200 },
    })
    assert.equal(status.config.rootPrefix, 'team/uploads')
    assert.equal(status.config.defaultExpiresSeconds, 1200)
    assert.equal(entry.config.rootPrefix, 'team/uploads/')
    assert.equal(entry.config.defaultExpiresSeconds, 1200)
    svc.config = normalizeConfig(entry.config)

    await assert.rejects(() => req({ action: 'credentials.save', credentials: { accessKeyId: '', secretAccessKey: '' } }), /Access Key ID/)

    status = await req({
      action: 'credentials.save',
      credentials: { accessKeyId: 'test-access-key-1234', secretAccessKey: 'test-secret-key-5678', sessionToken: 'test-session-token' },
    })
    assert.equal(status.ready, true)
    assert.equal(status.credentials.exists, true)
    assert.equal(status.credentials.hint, 'te••••34')
    assert.equal(status.credentials.hasSessionToken, true)
    assert.equal(JSON.stringify(status).includes('test-secret-key-5678'), false)
    assert.equal(JSON.stringify(status).includes('test-access-key-1234'), false)
    assert.equal(JSON.stringify(status).includes('test-session-token'), false)

    // Blank fields from the settings UI keep the stored values.
    status = await req({ action: 'credentials.save', credentials: { accessKeyId: '', secretAccessKey: '' } })
    assert.equal(status.credentials.exists, true)
    assert.equal(status.credentials.hasSessionToken, true)
    assert.equal((await harness.store.readRecord(CREDENTIAL_KEY)).payload.secretAccessKey, 'test-secret-key-5678')

    const testResult = await req({ action: 'test' })
    assert.equal(testResult.ok, true)
    assert.equal(testResult.bucket, BUCKET)
    assert.ok(s3Server.requests.some(request => request.method === 'HEAD' && request.path.startsWith(`/${BUCKET}`)))

    const uploadedSingle = await req({ action: 'upload', path: singlePath })
    assert.equal(uploadedSingle.mode, 'public')
    assert.equal(uploadedSingle.uploadedCount, 1)
    assert.equal(uploadedSingle.folder.kind, 'folder')
    assert.equal(uploadedSingle.folder.key, 'team/uploads/')
    assert.equal(uploadedSingle.folder.url, 'https://cdn.example.test/assets/team/uploads/')
    assert.equal(uploadedSingle.files[0].key, 'team/uploads/single.txt')
    assert.equal(uploadedSingle.files[0].url, 'https://cdn.example.test/assets/team/uploads/single.txt')
    assert.equal(s3Server.objects.get('team/uploads/single.txt').body.toString(), singleBody)
    const putRequest = s3Server.requests.find(request => request.method === 'PUT')
    assert.match(putRequest.headers.authorization, /Credential=test-access-key-1234\//)
    assert.equal(putRequest.headers['x-amz-security-token'], 'test-session-token')
    assert.equal(putRequest.headers.authorization.includes('test-secret-key-5678'), false)

    const uploadedSigned = await req({
      action: 'upload',
      path: singlePath,
      key: 'reports/2026/report 01.txt',
      linkMode: 'signed',
      expiresIn: 600,
    })
    assert.equal(uploadedSigned.mode, 'signed')
    assert.equal(uploadedSigned.files[0].key, 'team/uploads/reports/2026/report 01.txt')
    assert.equal(uploadedSigned.folder.key, 'team/uploads/reports/2026/')
    const signedFileUrl = new URL(uploadedSigned.files[0].url)
    assert.equal(signedFileUrl.searchParams.get('X-Amz-Expires'), '600')
    assert.equal(signedFileUrl.searchParams.has('X-Amz-Signature'), true)
    assert.match(signedFileUrl.searchParams.get('X-Amz-Credential'), /^test-access-key-1234\//)
    assert.equal(uploadedSigned.files[0].url.includes('test-secret-key-5678'), false)
    assert.ok(uploadedSigned.expiresAt)
    const signedFolderUrl = new URL(uploadedSigned.folder.url)
    assert.equal(signedFolderUrl.searchParams.get('list-type'), '2')
    assert.equal(signedFolderUrl.searchParams.get('prefix'), 'team/uploads/reports/2026/')
    assert.equal(signedFolderUrl.searchParams.get('X-Amz-Expires'), '600')
    const signedDownload = await fetch(uploadedSigned.files[0].url)
    assert.equal(signedDownload.status, 200)
    assert.equal(await signedDownload.text(), singleBody)
    const signedFolderResponse = await fetch(uploadedSigned.folder.url)
    assert.equal(signedFolderResponse.status, 200)
    const signedFolderXml = await signedFolderResponse.text()
    assert.match(signedFolderXml, /ListBucketResult/)
    assert.match(signedFolderXml, /<Key>team\/uploads\/reports\/2026\/report 01\.txt<\/Key>/)
    assert.ok(uploadedSigned.folder.note.includes('ListObjectsV2'))
    assert.ok(uploadedSigned.folder.note.includes('不是网页目录'))

    const uploadedFolder = await req({
      action: 'upload',
      path: folderPath,
      key: 'bundle release/',
      linkMode: 'signed',
      expiresIn: 300,
    })
    assert.equal(uploadedFolder.kind, 'folder')
    assert.equal(uploadedFolder.uploadedCount, 3)
    assert.equal(uploadedFolder.totalBytes, Buffer.byteLength('alpha') + Buffer.byteLength('# note') + Buffer.byteLength('unicode name content'))
    assert.equal(uploadedFolder.folder.key, 'team/uploads/bundle release/')
    assert.deepEqual(uploadedFolder.files.map(file => file.key).sort(), [
      'team/uploads/bundle release/alpha.txt',
      'team/uploads/bundle release/nested/notes.md',
      'team/uploads/bundle release/nested/空 格.txt',
    ].sort())
    for (const file of uploadedFolder.files) {
      const fileUrl = new URL(file.url)
      assert.equal(fileUrl.searchParams.get('X-Amz-Expires'), '300')
      assert.equal(fileUrl.searchParams.has('X-Amz-Signature'), true)
      const response = await fetch(file.url)
      assert.equal(response.status, 200)
      const expected = {
        'alpha.txt': 'alpha',
        'notes.md': '# note',
        '空 格.txt': 'unicode name content',
      }[file.name]
      assert.equal(await response.text(), expected)
    }
    const folderListingResponse = await fetch(uploadedFolder.folder.url)
    assert.equal(folderListingResponse.status, 200)
    const folderListing = await folderListingResponse.text()
    for (const file of uploadedFolder.files) {
      assert.ok(folderListing.includes(`<Key>${xmlEscape(file.key)}</Key>`))
    }
    assert.equal(new URL(uploadedFolder.folder.url).searchParams.get('list-type'), '2')

    const publicLink = await req({ action: 'link', key: 'reports/2026/report 01.txt', mode: 'public' })
    assert.equal(publicLink.kind, 'file')
    assert.equal(publicLink.mode, 'public')
    assert.equal(publicLink.url, 'https://cdn.example.test/assets/team/uploads/reports/2026/report%2001.txt')
    assert.equal(publicLink.expiresAt, null)

    const signedFolderLink = await req({ action: 'link', key: 'bundle release/', mode: 'signed', expiresIn: 450 })
    assert.equal(signedFolderLink.kind, 'folder')
    assert.equal(signedFolderLink.key, 'team/uploads/bundle release/')
    const signedFolderLinkParams = new URL(signedFolderLink.url).searchParams
    assert.equal(signedFolderLinkParams.get('list-type'), '2')
    assert.equal(signedFolderLinkParams.get('prefix'), 'team/uploads/bundle release/')
    assert.equal(signedFolderLinkParams.get('X-Amz-Expires'), '450')
    assert.equal((await fetch(signedFolderLink.url)).status, 200)
    await assert.rejects(() => req({ action: 'link', key: 'does-not-exist/', mode: 'signed' }), /文件夹不存在或为空/)
    await assert.rejects(() => req({ action: 'link', key: 'x', kind: 'weird' }), /链接类型只能是/)
    await assert.rejects(() => req({ action: 'link', key: 'reports/', kind: 'file' }), /文件链接需要提供具体的对象名称/)
    await assert.rejects(() => req({ action: 'link', key: 'single.txt', mode: 'public', expiresIn: 10 }), /60 到 604800/)

    const rootListing = await req({ action: 'list' })
    assert.equal(rootListing.prefix, '')
    assert.equal(rootListing.isTruncated, false)
    assert.deepEqual(rootListing.folders, ['bundle release/', 'reports/'])
    assert.deepEqual(rootListing.files.map(file => file.key), ['single.txt'])
    assert.equal(rootListing.files[0].size, Buffer.byteLength(singleBody))
    const nestedListing = await req({ action: 'list', prefix: 'bundle release/', limit: 10 })
    assert.deepEqual(nestedListing.folders, ['bundle release/nested/'])
    assert.deepEqual(nestedListing.files.map(file => file.key), ['bundle release/alpha.txt'])
    const firstPage = await req({ action: 'list', limit: 1 })
    assert.deepEqual(firstPage.folders, ['bundle release/'])
    assert.equal(firstPage.isTruncated, true)
    assert.equal(firstPage.nextToken, '1')
    const secondPage = await req({ action: 'list', limit: 1, nextToken: firstPage.nextToken })
    assert.deepEqual(secondPage.folders, ['reports/'])
    assert.equal(secondPage.nextToken, '2')
    const thirdPage = await req({ action: 'list', limit: 1, nextToken: secondPage.nextToken })
    assert.deepEqual(thirdPage.files.map(file => file.key), ['single.txt'])
    assert.equal(thirdPage.isTruncated, false)
    assert.equal(thirdPage.nextToken, null)
    await assert.rejects(() => req({ action: 'list', limit: 0 }), /limit 必须是/)

    // rootPrefix can be empty: the bucket root itself can still be shared as a signed folder listing.
    status = await req({ action: 'config.save', config: { ...svc.config, rootPrefix: '', publicBaseUrl: '', defaultLinkMode: 'signed' } })
    assert.equal(status.config.rootPrefix, '')
    svc.config = normalizeConfig(entry.config)
    const rootUpload = await req({ action: 'upload', path: singlePath, linkMode: 'signed', expiresIn: 120 })
    assert.equal(rootUpload.folder.key, '')
    assert.equal(rootUpload.files[0].key, 'single.txt')
    const rootUploadFolderUrl = new URL(rootUpload.folder.url)
    assert.equal(rootUploadFolderUrl.searchParams.get('list-type'), '2')
    assert.equal(rootUploadFolderUrl.searchParams.has('prefix'), false)
    const rootUploadFolderXml = await (await fetch(rootUpload.folder.url)).text()
    assert.match(rootUploadFolderXml, /ListBucketResult/)
    assert.match(rootUploadFolderXml, /<Key>single\.txt<\/Key>/)
    const rootFolderLink = await req({ action: 'link', key: '', mode: 'signed', expiresIn: 120 })
    assert.equal(rootFolderLink.kind, 'folder')
    assert.equal(rootFolderLink.key, '')
    assert.equal(new URL(rootFolderLink.url).searchParams.get('list-type'), '2')
    const rootFolderXml = await (await fetch(rootFolderLink.url)).text()
    assert.match(rootFolderXml, /<Key>single\.txt<\/Key>/)

    // Exercise the model-facing tool definitions, including their text renderers.
    const toolUpload = await uploadTool.execute({ path: singlePath, key: 'tools/path.txt', linkMode: 'signed', expiresIn: 120 }, {})
    assert.equal(toolUpload.files[0].key, 'tools/path.txt')
    const toolUploadText = uploadTool.output.render({}, toolUpload)[0].text
    assert.match(toolUploadText, /上传完成：共 1 个文件/)
    assert.ok(toolUploadText.includes(toolUpload.folder.url))
    assert.ok(toolUploadText.includes(toolUpload.files[0].url))
    const toolLink = await tools[1].execute({ key: 'single.txt', mode: 'signed', expiresIn: 120 }, {})
    assert.equal(toolLink.kind, 'file')
    assert.match(tools[1].output.render({}, toolLink)[0].text, /文件链接（签名临时链接）/)
    const toolFolderLink = await tools[1].execute({ key: 'tools/', mode: 'signed', expiresIn: 120 }, {})
    assert.equal(toolFolderLink.kind, 'folder')
    assert.match(tools[1].output.render({}, toolFolderLink)[0].text, /ListObjectsV2/)
    const toolList = await tools[2].execute({ prefix: 'tools/' }, {})
    assert.deepEqual(toolList.files.map(file => file.key), ['tools/path.txt'])
    assert.match(tools[2].output.render({}, toolList)[0].text, /tools\/path\.txt/)
    const toolStatus = await tools[3].execute({ check: true }, {})
    assert.equal(toolStatus.ready, true)
    assert.equal(toolStatus.check.ok, true)
    const toolStatusText = tools[3].output.render({ check: true }, toolStatus)[0].text
    assert.match(toolStatusText, /连接测试：成功/)
    assert.equal(toolStatusText.includes('test-secret-key-5678'), false)
    assert.equal(toolStatusText.includes('test-access-key-1234'), false)
    assert.equal(JSON.stringify(toolStatus).includes('test-secret-key-5678'), false)

    status = await req({ action: 'credentials.clear' })
    assert.equal(status.ready, false)
    assert.equal(status.credentials.exists, false)
    await assert.rejects(() => req({ action: 'upload', path: singlePath }), /尚未配置完整/)
  } finally {
    await svc.dispose()
    await s3Server.close()
    await fs.rm(temp, { recursive: true, force: true })
  }
})
