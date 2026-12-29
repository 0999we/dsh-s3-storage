# dsh-s3-storage

给 DeepSeek Harness（DSH）用的 **S3 兼容对象存储插件**：在设置里配置好 Bucket 后，AI 可以直接调用工具上传本地文件 / 整个文件夹、列出对象，并获取可分享的文件链接或文件夹链接。

兼容 AWS S3、Cloudflare R2、MinIO、阿里云 OSS（S3 兼容端点）、腾讯云 COS（S3 兼容端点）等支持 AWS Signature V4 的服务。端点、区域、Bucket、凭证、公开域名都可以在设置页面里改，不需要写配置文件。

## 界面

安装并重启 DSH 后，打开 **设置 → S3 对象存储**：

- 填写端点、区域、Bucket、访问前缀、公开访问域名，选择链接模式（自动 / 公开 / 签名）与默认签名有效期。
- 凭证单独保存在 DSH 凭证服务中并脱敏显示；Access Key 只显示掩码，不会回传给 AI 工具；密钥输入框留空表示保留原值，另有「清除凭证」按钮。
- 「测试连接」会执行一次 HeadBucket 校验；「保存设置」保存非敏感配置。
- 支持中文 / English，跟随 DSH 语言切换。

## 给 AI 的工具

配置完成并测试连接后，以下工具会自动出现在 AI 的工具列表里：

| 工具 | 作用 |
| --- | --- |
| `s3_upload` | 上传单个本地文件或整个本地文件夹（自动识别），返回每个文件链接及所属文件夹链接；`key` 可选 |
| `s3_get_link` | 获取已存在文件或文件夹的访问链接；`key` 为空或以 `/` 结尾表示当前前缀文件夹 |
| `s3_list` | 列出当前访问前缀下的对象与文件夹，支持 `prefix`、`limit`、`nextToken` 分页 |
| `s3_status` | 查看当前配置 / 连接状态，`check: true` 会执行 HeadBucket；不会暴露密钥 |

工具的成功结果统一包含 `ok`，以及按工具区分的字段：

- `s3_upload`：`bucket`、`mode`（`public` / `signed`）、`kind`（`file` / `folder`）、`folder`（文件夹链接结果）、`files`（每个上传文件的 `key`、`name`、`size`、`url`）、`uploadedCount`、`totalBytes`、`expiresAt`
- `s3_get_link`：`kind`、`key`、`mode`、`url`、`expiresAt`（文件夹还带 `note`）
- `s3_list`：`prefix`、`folders`、`files`（每个文件的 `key`、`name`、`size`、`lastModified`）、`isTruncated`、`nextToken`

AI 使用示例（自然语言即可）：

> 把 `D:\docs\方案.pdf` 上传到 S3，发我一个链接
>
> 把 `D:\reports\2026` 整个文件夹传到 `uploads/2026/`，然后给我文件夹链接
>
> 看看 S3 里 `uploads/` 下现在有什么

## 链接模式说明

- **公开（public）**：返回 `公开访问域名` + `对象 key`。要求已配置公开访问域名，并且 Bucket 或 CDN 已开启公共读；未配置公开域名时使用公开模式会给出明确报错。
- **签名（signed）**：用 AWS SigV4 生成临时 GET 链接，默认 3600 秒，可配置 60–604800 秒。适合私有 Bucket；内容通过 `response-content-disposition` 作为附件下载。
- **文件夹链接**：
  - 公开模式返回文件夹前缀的访问地址；必须由静态网站托管 / CDN 或 Bucket 列表页提供目录展示，S3 原生并不把前缀当对象提供 HTML。
  - 签名模式生成的是 **ListObjectsV2 签名 XML 地址**（需要 `s3:ListBucket` 权限），适合同样持有签名链接的人或程序查看目录。若希望得到网页形式，请使用公开模式并自行配置静态目录页。
- 「自动（auto）」模式：填了公开域名就用公开链接，否则用签名链接；也可在设置里或单次调用时固定为公开或签名。

## 配置字段

| 字段 | 说明 |
| --- | --- |
| `endpoint` | S3 API 端点，例如 `https://s3.ap-east-1.amazonaws.com`、`https://<account>.r2.cloudflarestorage.com`、`http://127.0.0.1:9000`；AWS 留空使用默认端点 |
| `region` | 区域，默认 `us-east-1` |
| `bucket` | Bucket 名称 |
| `rootPrefix` | 默认访问前缀（对象 key 的目录前缀），可留空表示 Bucket 根 |
| `publicBaseUrl` | 公开访问域名（可选），例如 `https://cdn.example.com`，自动去掉末尾 `/` |
| `defaultLinkMode` | `auto` / `public` / `signed` |
| `defaultExpiresSeconds` | 签名有效期（秒），默认 3600，范围 60–604800 |
| `forcePathStyle` | 是否使用 path-style 地址，自建 MinIO 等通常需要开启，默认开启 |
| `accessKeyId` / `secretAccessKey` / `sessionToken` | 凭证，只保存在 DSH 的凭证服务里，不写入普通设置、不写日志 |

凭证与配置保存在 DSH profile 的凭证 / 设置存储中，不会进入插件包；设置页不会回显完整密钥。

## 安装

### 从应用市场安装（推荐）

在 DSH 的应用市场（插件市场 / 发现）中搜索 `dsh-s3-storage`，点击安装并启用，然后打开 **设置 → S3 对象存储**。

应用市场展示依赖社区目录收录与同步。如果暂时搜索不到，可以直接使用下面的预构建包：

### 使用预构建包（无需本地构建）

从 [GitHub Releases](https://github.com/0999we/dsh-s3-storage/releases/latest) 下载 `dsh-s3-storage-0.1.0.tgz`，然后在 DSH 的插件页点击「添加插件」，填入该下载包的地址；或在终端执行：

```powershell
dsh plugin --profile <你的 profile，桌面端通常是 desktop> add https://github.com/0999we/dsh-s3-storage/releases/download/v0.1.0/dsh-s3-storage-0.1.0.tgz
```

安装完成后，在插件管理中启用 `dsh-s3-storage`（或按 DSH 提示重新加载）。

### 从源码开发

仓库已经包含可直接安装的 `lib/` 构建产物，修改源码后才需要重新构建：

```powershell
npm ci
npm run build
npm test
```

- `lib/index.js` 是宿主端（服务、S3 客户端、AI 工具、RPC），`lib/client.js` 是浏览器端设置页；`src/` 为源码，`locale/` 为双语文案，`test/run-tests.mjs` 为单元与模拟 S3 端到端测试。
- 修改宿主端源码后需要重新构建，再在插件管理中重新应用该 bundle。只修改浏览器设置页时，重新构建并刷新对应 DSH 页面即可。
- 真实云服务连通性取决于你的账号、Bucket 权限与网络；仓库内测试使用本地 mock S3 验证协议路径、签名链接形态、上传与分页逻辑。

## 安全与限制

- 所有上传 / 列目录 / 取链接请求都在 DSH 宿主进程里发出，由宿主持有凭证；浏览器端不直接接触 Secret Key。
- 默认会把文件夹递归读入上传清单，单文件按流读取（AWS SDK 分片上传）；极大目录会受内存与耗时限制。
- 文件夹链接不会为每个对象单独签名；签名 XML 列表会返回前缀下最多 1000 个对象（分页信息在 XML 中）。
- 公开链接是否可访问由 Bucket 策略、CORS、CDN 与对象权限决定，插件不会自动修改 Bucket 策略。

## License

MIT
