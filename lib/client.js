/* dsh-s3-storage web client */
window.__ModuleLoader__.load({
  id: "dsh-s3-storage",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/client.jsx
  var client_exports = {};
  __export(client_exports, {
    apply: () => apply,
    inject: () => inject
  });
  module.exports = __toCommonJS(client_exports);
  var import_react = __toESM(require("react"), 1);

  // locale/zh.json
  var zh_default = {
    navLabel: "S3 \u5BF9\u8C61\u5B58\u50A8",
    title: "S3 \u5BF9\u8C61\u5B58\u50A8",
    subtitle: "\u628A\u6587\u4EF6\u4F20\u4E0A\u53BB\uFF0C\u628A\u94FE\u63A5\u4EA4\u7ED9 AI\u3002",
    statusReady: "\u914D\u7F6E\u5B8C\u6574",
    statusWaiting: "\u7B49\u5F85\u914D\u7F6E",
    statusLoading: "\u6B63\u5728\u8BFB\u53D6\u63D2\u4EF6\u72B6\u6001\u2026",
    loadFailed: "\u8BFB\u53D6\u63D2\u4EF6\u72B6\u6001\u5931\u8D25",
    retry: "\u91CD\u65B0\u52A0\u8F7D",
    missingNeeded: "\u8FD8\u9700\u8981\u5B8C\u6210\uFF1A",
    missingEndpoint: "S3 Endpoint",
    missingBucket: "Bucket",
    missingCredentials: "Access Key ID \u548C Secret Access Key",
    configTitle: "\u8FDE\u63A5\u4E0E\u94FE\u63A5\u914D\u7F6E",
    configDesc: "\u586B\u5199\u4F60\u7684 S3 \u517C\u5BB9\u670D\u52A1\u4FE1\u606F\uFF0C\u4FDD\u5B58\u540E\u7ACB\u5373\u751F\u6548\u3002",
    endpointLabel: "S3 Endpoint",
    endpointPlaceholder: "https://s3.example.com",
    endpointHint: "\u53EF\u7559\u7A7A\u4F7F\u7528 AWS \u5B98\u65B9 S3 \u5730\u5740\uFF1B\u5176\u4ED6 S3 \u517C\u5BB9\u670D\u52A1\u8BF7\u586B\u5E26 http:// \u6216 https:// \u7684 Endpoint\uFF0C\u4E0D\u8981\u586B\u516C\u5F00\u8BBF\u95EE\u57DF\u540D\u3002",
    regionLabel: "Region",
    regionHint: "AWS S3 \u586B\u5B9E\u9645\u533A\u57DF\uFF1BCloudflare R2 \u901A\u5E38\u586B auto\u3002",
    bucketLabel: "Bucket",
    bucketPlaceholder: "my-bucket",
    rootPrefixLabel: "\u7EDF\u4E00\u5B58\u50A8\u524D\u7F00",
    optional: "\u53EF\u9009",
    rootPrefixPlaceholder: "\u4F8B\u5982 uploads/ai",
    rootPrefixHint: "\u6240\u6709\u4E0A\u4F20\u548C\u94FE\u63A5\u90FD\u4F1A\u81EA\u52A8\u52A0\u5728\u5BF9\u8C61\u952E\u524D\u9762\uFF0C\u9002\u5408\u5171\u7528\u4E00\u4E2A Bucket\u3002",
    publicBaseUrlLabel: "\u516C\u5F00\u8BBF\u95EE Base URL",
    publicBaseUrlPlaceholder: "https://files.example.com",
    publicBaseUrlHint: "\u53EF\u9009\u3002\u5BF9\u8C61\u516C\u5F00\u53EF\u8BFB\u65F6\u586B\u5199\u81EA\u5B9A\u4E49\u57DF\u540D\u6216 CDN \u5730\u5740\uFF1B\u4E0D\u586B\u5219\u9ED8\u8BA4\u7528\u7B7E\u540D\u94FE\u63A5\u3002",
    defaultLinkModeLabel: "\u9ED8\u8BA4\u94FE\u63A5\u65B9\u5F0F",
    modeAutoLabel: "\u81EA\u52A8\uFF08\u6709\u516C\u5F00\u5730\u5740\u7528\u516C\u5F00\uFF0C\u5426\u5219\u7528\u7B7E\u540D\uFF09",
    modePublic: "\u516C\u5F00\u94FE\u63A5",
    modeSigned: "\u7B7E\u540D\u4E34\u65F6\u94FE\u63A5",
    defaultLinkModeHint: "AI \u4E5F\u53EF\u4EE5\u5728\u5355\u6B21\u8C03\u7528\u65F6\u6307\u5B9A\u5176\u4ED6\u65B9\u5F0F\u3002",
    forcePathStyleLabel: "\u5F3A\u5236\u8DEF\u5F84\u98CE\u683C\uFF08Path-style\uFF09",
    forcePathStyleHint: "\u5927\u591A\u6570\u81EA\u5EFA\u3001MinIO\u3001R2\u3001OSS \u517C\u5BB9\u670D\u52A1\u5EFA\u8BAE\u5F00\u542F\uFF1BAWS S3 \u5982\u679C\u865A\u62DF\u4E3B\u673A\u98CE\u683C\u53EF\u7528\u53EF\u5173\u95ED\u3002",
    defaultExpiresLabel: "\u9ED8\u8BA4\u7B7E\u540D\u6709\u6548\u671F\uFF08\u79D2\uFF09",
    defaultExpiresHint: "60\u2013604800 \u79D2\uFF08\u6700\u957F 7 \u5929\uFF09\u3002\u516C\u5F00\u94FE\u63A5\u4E0D\u4F7F\u7528\u8FD9\u4E2A\u503C\u3002",
    saveConfig: "\u4FDD\u5B58\u8FDE\u63A5\u914D\u7F6E",
    saving: "\u4FDD\u5B58\u4E2D\u2026",
    configSaved: "\u8FDE\u63A5\u914D\u7F6E\u5DF2\u4FDD\u5B58\u5E76\u751F\u6548\u3002",
    credentialsTitle: "\u8BBF\u95EE\u51ED\u636E",
    credentialsDesc: "\u51ED\u636E\u72EC\u7ACB\u4FDD\u5B58\u5230 DSH \u51ED\u636E\u5E93\uFF0C\u4E0D\u4F1A\u5199\u8FDB\u914D\u7F6E\u6587\u4EF6\u6216\u66B4\u9732\u7ED9 AI\u3002",
    credSaved: "\u5DF2\u4FDD\u5B58\u51ED\u636E",
    credMissing: "\u5C1A\u672A\u4FDD\u5B58\u51ED\u636E",
    credHintReady: "AI \u5DE5\u5177\u548C\u8FDE\u63A5\u6D4B\u8BD5\u4F1A\u81EA\u52A8\u4F7F\u7528\u8FD9\u4EFD\u51ED\u636E\u3002",
    credHintMissing: "\u8BF7\u586B\u5199 Access Key ID \u548C Secret Access Key\uFF1B\u5EFA\u8BAE\u53EA\u6388\u4E88\u8FD9\u4E2A Bucket \u9700\u8981\u7684\u8BFB\u5199\u6743\u9650\u3002",
    accessKeyLabel: "Access Key ID",
    accessKeyPlaceholder: "\u8F93\u5165 Access Key ID",
    accessKeyPlaceholderSaved: "\u5DF2\u4FDD\u5B58\uFF1B\u7559\u7A7A\u8868\u793A\u4E0D\u4FEE\u6539",
    secretLabel: "Secret Access Key",
    secretPlaceholder: "\u8F93\u5165 Secret Access Key",
    secretPlaceholderSaved: "\u5DF2\u4FDD\u5B58\uFF1B\u7559\u7A7A\u8868\u793A\u4E0D\u4FEE\u6539",
    sessionTokenLabel: "Session Token",
    sessionTokenPlaceholder: "\u4E34\u65F6\u51ED\u636E\u624D\u9700\u8981\u586B\u5199",
    sessionTokenPlaceholderSaved: "\u5DF2\u4FDD\u5B58\uFF1B\u7559\u7A7A\u8868\u793A\u4E0D\u4FEE\u6539",
    show: "\u663E\u793A",
    hide: "\u9690\u85CF",
    saveCredentials: "\u4FDD\u5B58\u51ED\u636E",
    clearCredentials: "\u6E05\u9664\u5DF2\u4FDD\u5B58\u51ED\u636E",
    clearing: "\u6E05\u9664\u4E2D\u2026",
    credsSaved: "\u8BBF\u95EE\u51ED\u636E\u5DF2\u4FDD\u5B58\uFF0C\u63A5\u4E0B\u6765\u53EF\u4EE5\u6D4B\u8BD5\u8FDE\u63A5\u3002",
    credsCleared: "\u5DF2\u6E05\u9664\u4FDD\u5B58\u7684\u51ED\u636E\u3002",
    testConnection: "\u6D4B\u8BD5\u8FDE\u63A5",
    testing: "\u6D4B\u8BD5\u4E2D\u2026",
    testSuccess: "\u8FDE\u63A5\u6210\u529F\uFF1ABucket \u53EF\u8BBF\u95EE\u3002",
    footerNote: "AI \u53EF\u76F4\u63A5\u8C03\u7528\u8FD9\u4E9B\u5DE5\u5177\uFF1A",
    footerPrivacy: "\u5BC6\u94A5\u53EA\u4FDD\u5B58\u5728\u672C\u673A DSH \u51ED\u636E\u5E93\u3002",
    requestFailed: "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
    loading: "\u6B63\u5728\u52A0\u8F7D\u914D\u7F6E\u2026"
  };

  // locale/en.json
  var en_default = {
    navLabel: "S3 Storage",
    title: "S3 Object Storage",
    subtitle: "Upload files and hand links to AI.",
    statusReady: "Configured",
    statusWaiting: "Needs setup",
    statusLoading: "Loading plugin status\u2026",
    loadFailed: "Could not load plugin status",
    retry: "Retry",
    missingNeeded: "Still needed:",
    missingEndpoint: "S3 endpoint",
    missingBucket: "Bucket",
    missingCredentials: "Access Key ID and Secret Access Key",
    configTitle: "Connection & link settings",
    configDesc: "Enter your S3-compatible service details; changes apply as soon as you save.",
    endpointLabel: "S3 endpoint",
    endpointPlaceholder: "https://s3.example.com",
    endpointHint: "Leave blank for official AWS S3, or enter the http(s):// endpoint of your S3-compatible service. Do not use the public bucket domain here.",
    regionLabel: "Region",
    regionHint: "Use the real region for AWS S3; Cloudflare R2 is usually auto.",
    bucketLabel: "Bucket",
    bucketPlaceholder: "my-bucket",
    rootPrefixLabel: "Shared storage prefix",
    optional: "Optional",
    rootPrefixPlaceholder: "e.g. uploads/ai",
    rootPrefixHint: "Automatically prepended to every object key\u2014useful when sharing one bucket.",
    publicBaseUrlLabel: "Public base URL",
    publicBaseUrlPlaceholder: "https://files.example.com",
    publicBaseUrlHint: "Optional. Set a public CDN or custom-domain base if objects are publicly readable; otherwise signed links are used.",
    defaultLinkModeLabel: "Default link type",
    modeAutoLabel: "Auto (public if configured, otherwise signed)",
    modePublic: "Public link",
    modeSigned: "Signed temporary link",
    defaultLinkModeHint: "The AI can override this per call.",
    forcePathStyleLabel: "Force path-style addressing",
    forcePathStyleHint: "Recommended for MinIO, R2, OSS-compatible and most self-hosted services. Disable for AWS S3 if virtual-hosted style works.",
    defaultExpiresLabel: "Default signed URL lifetime (seconds)",
    defaultExpiresHint: "60\u2013604800 seconds (up to 7 days). Public links ignore this value.",
    saveConfig: "Save connection settings",
    saving: "Saving\u2026",
    configSaved: "Connection settings saved.",
    credentialsTitle: "Access credentials",
    credentialsDesc: "Credentials are stored in the DSH credential store\u2014not in config files and never exposed to the AI.",
    credSaved: "Credentials saved",
    credMissing: "No credentials saved",
    credHintReady: "AI tools and the connection test use this credential automatically.",
    credHintMissing: "Enter an Access Key ID and Secret Access Key. Grant only the read/write permissions this bucket needs.",
    accessKeyLabel: "Access Key ID",
    accessKeyPlaceholder: "Enter Access Key ID",
    accessKeyPlaceholderSaved: "Saved; leave blank to keep unchanged",
    secretLabel: "Secret Access Key",
    secretPlaceholder: "Enter Secret Access Key",
    secretPlaceholderSaved: "Saved; leave blank to keep unchanged",
    sessionTokenLabel: "Session Token",
    sessionTokenPlaceholder: "Only for temporary credentials",
    sessionTokenPlaceholderSaved: "Saved; leave blank to keep unchanged",
    show: "Show",
    hide: "Hide",
    saveCredentials: "Save credentials",
    clearCredentials: "Clear saved credentials",
    clearing: "Clearing\u2026",
    credsSaved: "Credentials saved. You can test the connection now.",
    credsCleared: "Saved credentials cleared.",
    testConnection: "Test connection",
    testing: "Testing\u2026",
    testSuccess: "Connection OK: bucket is reachable.",
    footerNote: "Tools available to the AI:",
    footerPrivacy: "Secrets stay in the local DSH credential store.",
    requestFailed: "Operation failed. Please try again.",
    loading: "Loading settings\u2026"
  };

  // src/styles.js
  var STYLE_TEXT = `
  .dsh-s3-root {
    --s3-text: var(--dsw-alias-label, #1f2328);
    --s3-muted: var(--dsw-alias-label-secondary, #667085);
    --s3-brand: var(--dsw-alias-brand, #2563eb);
    --s3-card: rgba(127, 127, 127, 0.055);
    --s3-card-border: rgba(127, 127, 127, 0.2);
    --s3-input: rgba(127, 127, 127, 0.06);
    --s3-danger: #dc2626;
    --s3-success: #16a34a;
    width: 100%;
    max-width: 820px;
    min-width: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px 2px 36px;
    color: var(--s3-text);
    font-family: inherit;
    font-size: 14px;
    line-height: 1.55;
  }
  .dsh-s3-root *, .dsh-s3-root *::before, .dsh-s3-root *::after { box-sizing: border-box; }
  .dsh-s3-hero {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px 22px;
    border-radius: 18px;
    border: 1px solid color-mix(in srgb, var(--s3-brand) 28%, transparent);
    background:
      radial-gradient(120% 160% at 100% 0%, color-mix(in srgb, #06b6d4 20%, transparent), transparent 58%),
      linear-gradient(135deg, color-mix(in srgb, var(--s3-brand) 16%, transparent), color-mix(in srgb, var(--s3-brand) 5%, transparent));
  }
  .dsh-s3-hero::after {
    content: "";
    position: absolute;
    width: 150px;
    height: 150px;
    right: -45px;
    top: -65px;
    border-radius: 50%;
    border: 22px solid color-mix(in srgb, #06b6d4 12%, transparent);
    pointer-events: none;
  }
  .dsh-s3-hero-icon {
    flex: 0 0 auto;
    width: 52px;
    height: 52px;
    display: grid;
    place-items: center;
    border-radius: 15px;
    color: #fff;
    background: linear-gradient(145deg, #2563eb, #0ea5e9);
    box-shadow: 0 10px 24px -10px rgba(37, 99, 235, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  }
  .dsh-s3-hero-copy { flex: 1 1 auto; min-width: 0; position: relative; z-index: 1; }
  .dsh-s3-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
  .dsh-s3-title { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
  .dsh-s3-subtitle { margin: 4px 0 0; color: var(--s3-muted); font-size: 13px; }
  .dsh-s3-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 650;
    white-space: nowrap;
    border: 1px solid transparent;
  }
  .dsh-s3-chip::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 18%, transparent); }
  .dsh-s3-chip.ready { color: var(--s3-success); background: color-mix(in srgb, var(--s3-success) 12%, transparent); border-color: color-mix(in srgb, var(--s3-success) 28%, transparent); }
  .dsh-s3-chip.waiting { color: #b45309; background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.32); }
  @media (prefers-color-scheme: dark) { .dsh-s3-chip.waiting { color: #fbbf24; } }
  .dsh-s3-notice {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 13px;
    border: 1px solid transparent;
    word-break: break-word;
  }
  .dsh-s3-notice.warn { color: #92400e; background: rgba(245, 158, 11, 0.1); border-color: rgba(245, 158, 11, 0.28); }
  .dsh-s3-notice.ok { color: var(--s3-success); background: color-mix(in srgb, var(--s3-success) 9%, transparent); border-color: color-mix(in srgb, var(--s3-success) 25%, transparent); }
  .dsh-s3-notice.error { color: var(--s3-danger); background: color-mix(in srgb, var(--s3-danger) 8%, transparent); border-color: color-mix(in srgb, var(--s3-danger) 25%, transparent); }
  @media (prefers-color-scheme: dark) {
    .dsh-s3-notice.warn { color: #fcd34d; }
    .dsh-s3-notice.ok { color: #4ade80; }
    .dsh-s3-notice.error { color: #f87171; }
  }
  .dsh-s3-card {
    border-radius: 16px;
    border: 1px solid var(--s3-card-border);
    background: var(--s3-card);
    overflow: hidden;
  }
  .dsh-s3-card-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 15px 18px;
    border-bottom: 1px solid var(--s3-card-border);
    background: rgba(127, 127, 127, 0.035);
  }
  .dsh-s3-step {
    flex: 0 0 auto;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    color: var(--s3-brand);
    background: color-mix(in srgb, var(--s3-brand) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--s3-brand) 22%, transparent);
  }
  .dsh-s3-card-title { margin: 0; font-size: 15px; font-weight: 650; }
  .dsh-s3-card-desc { margin: 2px 0 0; color: var(--s3-muted); font-size: 12.5px; }
  .dsh-s3-card-body { padding: 18px; display: flex; flex-direction: column; gap: 15px; }
  .dsh-s3-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px 16px; align-items: start; }
  .dsh-s3-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .dsh-s3-field.wide { grid-column: 1 / -1; }
  .dsh-s3-label { font-size: 12.5px; font-weight: 600; color: var(--s3-text); display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
  .dsh-s3-label .optional { font-weight: 400; font-size: 11.5px; color: var(--s3-muted); }
  .dsh-s3-input, .dsh-s3-select {
    width: 100%;
    height: 38px;
    padding: 0 11px;
    border-radius: 10px;
    border: 1px solid var(--s3-card-border);
    background: var(--s3-input);
    color: var(--s3-text);
    font: inherit;
    font-size: 13.5px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  }
  .dsh-s3-input::placeholder { color: var(--s3-muted); opacity: 0.75; }
  .dsh-s3-input:hover, .dsh-s3-select:hover { border-color: color-mix(in srgb, var(--s3-brand) 35%, var(--s3-card-border)); }
  .dsh-s3-input:focus, .dsh-s3-select:focus { border-color: var(--s3-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--s3-brand) 16%, transparent); background: color-mix(in srgb, var(--s3-text) 3%, transparent); }
  .dsh-s3-input:disabled, .dsh-s3-select:disabled { opacity: 0.6; cursor: not-allowed; }
  .dsh-s3-select { appearance: auto; cursor: pointer; }
  .dsh-s3-select option { color: #111827; background: #ffffff; }
  .dsh-s3-hint { margin: 0; color: var(--s3-muted); font-size: 12px; line-height: 1.5; }
  .dsh-s3-check {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 11px 12px;
    border-radius: 10px;
    border: 1px dashed var(--s3-card-border);
    cursor: pointer;
  }
  .dsh-s3-check input { margin: 3px 0 0; accent-color: var(--s3-brand); width: 15px; height: 15px; flex: 0 0 auto; cursor: pointer; }
  .dsh-s3-check strong { display: block; font-size: 13px; font-weight: 600; }
  .dsh-s3-check .dsh-s3-hint { display: block; margin-top: 1px; }
  .dsh-s3-secret-wrap { position: relative; }
  .dsh-s3-secret-wrap .dsh-s3-input { padding-right: 58px; }
  .dsh-s3-reveal {
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    border: 0;
    background: transparent;
    color: var(--s3-muted);
    font: inherit;
    font-size: 12px;
    padding: 5px 7px;
    border-radius: 7px;
    cursor: pointer;
  }
  .dsh-s3-reveal:hover { color: var(--s3-brand); background: color-mix(in srgb, var(--s3-brand) 10%, transparent); }
  .dsh-s3-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .dsh-s3-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 36px;
    padding: 0 15px;
    border-radius: 10px;
    border: 1px solid transparent;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.12s ease, box-shadow 0.15s ease, background 0.15s ease, opacity 0.15s ease;
    white-space: nowrap;
  }
  .dsh-s3-btn:active:not(:disabled) { transform: translateY(1px); }
  .dsh-s3-btn:focus-visible { outline: 2px solid var(--s3-brand); outline-offset: 2px; }
  .dsh-s3-btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .dsh-s3-btn.primary {
    color: #fff;
    background: linear-gradient(135deg, #2563eb, #0ea5e9);
    box-shadow: 0 8px 18px -10px rgba(37, 99, 235, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }
  .dsh-s3-btn.primary:hover:not(:disabled) { box-shadow: 0 10px 22px -9px rgba(37, 99, 235, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.26); }
  .dsh-s3-btn.ghost { color: var(--s3-text); background: rgba(127, 127, 127, 0.06); border-color: var(--s3-card-border); }
  .dsh-s3-btn.ghost:hover:not(:disabled) { border-color: color-mix(in srgb, var(--s3-brand) 45%, var(--s3-card-border)); color: var(--s3-brand); background: color-mix(in srgb, var(--s3-brand) 8%, transparent); }
  .dsh-s3-btn.danger { color: var(--s3-danger); background: transparent; border-color: color-mix(in srgb, var(--s3-danger) 30%, transparent); }
  .dsh-s3-btn.danger:hover:not(:disabled) { background: color-mix(in srgb, var(--s3-danger) 9%, transparent); }
  .dsh-s3-btn.small { min-height: 30px; padding: 0 11px; font-size: 12.5px; border-radius: 8px; }
  .dsh-s3-message { font-size: 12.5px; min-width: 0; word-break: break-word; }
  .dsh-s3-message.ok { color: var(--s3-success); }
  .dsh-s3-message.error { color: var(--s3-danger); }
  .dsh-s3-cred-state {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 11px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--s3-text) 4%, transparent);
    border: 1px solid var(--s3-card-border);
    font-size: 12.5px;
  }
  .dsh-s3-cred-state .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--s3-muted); flex: 0 0 auto; }
  .dsh-s3-cred-state.saved .dot { background: var(--s3-success); box-shadow: 0 0 0 3px color-mix(in srgb, var(--s3-success) 18%, transparent); }
  .dsh-s3-cred-state code { font-family: ui-monospace, "Cascadia Code", Consolas, monospace; font-size: 12px; padding: 1px 5px; border-radius: 5px; background: color-mix(in srgb, var(--s3-text) 8%, transparent); }
  .dsh-s3-divider { height: 1px; background: var(--s3-card-border); margin: 1px 0; }
  .dsh-s3-footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; color: var(--s3-muted); font-size: 12px; padding: 0 2px; }
  .dsh-s3-tools { display: inline-flex; flex-wrap: wrap; gap: 5px; }
  .dsh-s3-tool-tag { font-family: ui-monospace, "Cascadia Code", Consolas, monospace; font-size: 11px; padding: 1px 6px; border-radius: 5px; border: 1px solid var(--s3-card-border); background: rgba(127, 127, 127, 0.05); color: var(--s3-muted); }
  .dsh-s3-skeleton { display: flex; align-items: center; gap: 10px; padding: 22px; color: var(--s3-muted); font-size: 13px; }
  .dsh-s3-spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--s3-brand) 22%, transparent); border-top-color: var(--s3-brand); animation: dsh-s3-spin 0.8s linear infinite; flex: 0 0 auto; }
  @keyframes dsh-s3-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .dsh-s3-spinner { animation-duration: 1.8s; } .dsh-s3-btn { transition: none; } }
  @media (max-width: 560px) {
    .dsh-s3-hero { padding: 16px; gap: 12px; border-radius: 14px; }
    .dsh-s3-hero-icon { width: 44px; height: 44px; border-radius: 13px; }
    .dsh-s3-title { font-size: 18px; }
    .dsh-s3-card-body { padding: 15px; }
    .dsh-s3-card-head { padding: 13px 15px; }
  }
  `;

  // src/client.jsx
  var NS = "dsh-s3-storage";
  var EMPTY_CREDENTIALS = { accessKeyId: "", secretAccessKey: "", sessionToken: "" };
  function errorMessage(error, fallback) {
    if (!error) return fallback;
    if (typeof error === "string") return error;
    if (typeof error.message === "string" && error.message.length > 0) return error.message;
    return fallback;
  }
  function createRpc(ctx) {
    return async (request, signal) => {
      const connection = typeof ctx.get === "function" ? ctx.get("connection") : ctx.connection;
      if (!connection || !connection.rpc || typeof connection.rpc.call !== "function") {
        throw new Error("DSH connection is not available. Reload the page and try again.");
      }
      let envelope;
      try {
        envelope = await connection.rpc.call("/api", "s3Ops/request", { args: { request } }, signal);
      } catch (error) {
        throw new Error(errorMessage(error, "Request failed"));
      }
      if (!envelope || envelope.ok !== true) {
        throw new Error(errorMessage(envelope && envelope.error, "Request failed"));
      }
      return envelope.value;
    };
  }
  function S3Logo({ size = 24 }) {
    return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 18h10a4 4 0 0 0 .8-7.92A5.5 5.5 0 0 0 7.1 8.6 4 4 0 0 0 7 18Z", stroke: "currentColor", strokeWidth: "1.7", strokeLinejoin: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M12 16V10m0 0-2.3 2.3M12 10l2.3 2.3", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round" }));
  }
  function Field({ label, optional, hint, wide, htmlFor, children }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: wide ? "dsh-s3-field wide" : "dsh-s3-field" }, /* @__PURE__ */ import_react.default.createElement("label", { className: "dsh-s3-label", htmlFor }, /* @__PURE__ */ import_react.default.createElement("span", null, label), optional ? /* @__PURE__ */ import_react.default.createElement("span", { className: "optional" }, optional) : null), children, hint ? /* @__PURE__ */ import_react.default.createElement("p", { className: "dsh-s3-hint" }, hint) : null);
  }
  function SecretInput({ id, value, onChange, placeholder, show, onToggle, showLabel, hideLabel, disabled }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-secret-wrap" }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id,
        className: "dsh-s3-input",
        type: show ? "text" : "password",
        value,
        onChange,
        placeholder,
        disabled,
        autoComplete: "new-password",
        spellCheck: false
      }
    ), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "dsh-s3-reveal", onClick: onToggle, disabled, "aria-label": show ? hideLabel : showLabel }, show ? hideLabel : showLabel));
  }
  function Message({ message }) {
    if (!message) return null;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: `dsh-s3-message ${message.type}`, role: "status" }, message.text);
  }
  function S3Settings({ rpc, t }) {
    const [status, setStatus] = (0, import_react.useState)(null);
    const [config, setConfig] = (0, import_react.useState)(null);
    const [credentials, setCredentials] = (0, import_react.useState)(EMPTY_CREDENTIALS);
    const [loading, setLoading] = (0, import_react.useState)(true);
    const [loadError, setLoadError] = (0, import_react.useState)("");
    const [configBusy, setConfigBusy] = (0, import_react.useState)(false);
    const [credentialsBusy, setCredentialsBusy] = (0, import_react.useState)(false);
    const [clearing, setClearing] = (0, import_react.useState)(false);
    const [testing, setTesting] = (0, import_react.useState)(false);
    const [configMsg, setConfigMsg] = (0, import_react.useState)(null);
    const [credentialsMsg, setCredentialsMsg] = (0, import_react.useState)(null);
    const [testMsg, setTestMsg] = (0, import_react.useState)(null);
    const [showSecret, setShowSecret] = (0, import_react.useState)(false);
    const [showToken, setShowToken] = (0, import_react.useState)(false);
    const mounted = (0, import_react.useRef)(true);
    (0, import_react.useEffect)(() => {
      mounted.current = true;
      return () => {
        mounted.current = false;
      };
    }, []);
    const applyStatus = (0, import_react.useCallback)((next) => {
      if (!mounted.current || !next || !next.config) return;
      setStatus(next);
      setConfig({
        ...next.config,
        defaultExpiresSeconds: String(next.config.defaultExpiresSeconds ?? 3600)
      });
      setLoadError("");
    }, []);
    const load = (0, import_react.useCallback)(async () => {
      setLoading(true);
      setLoadError("");
      try {
        const next = await rpc({ action: "status" });
        applyStatus(next);
      } catch (error) {
        if (mounted.current) setLoadError(errorMessage(error, t("requestFailed")));
      } finally {
        if (mounted.current) setLoading(false);
      }
    }, [rpc, applyStatus, t]);
    (0, import_react.useEffect)(() => {
      load();
    }, [load]);
    const updateConfig = (key, value) => {
      setConfig((previous) => previous ? { ...previous, [key]: value } : previous);
      setConfigMsg(null);
    };
    const updateCredentials = (key, value) => {
      setCredentials((previous) => ({ ...previous, [key]: value }));
      setCredentialsMsg(null);
    };
    const saveConfig = async (event) => {
      event.preventDefault();
      if (configBusy || !config) return;
      setConfigBusy(true);
      setConfigMsg(null);
      try {
        const next = await rpc({
          action: "config.save",
          config: {
            ...config,
            endpoint: config.endpoint.trim(),
            region: config.region.trim(),
            bucket: config.bucket.trim(),
            rootPrefix: config.rootPrefix.trim(),
            publicBaseUrl: config.publicBaseUrl.trim(),
            defaultExpiresSeconds: Number(config.defaultExpiresSeconds)
          }
        });
        applyStatus(next);
        setTestMsg(null);
        setConfigMsg({ type: "ok", text: t("configSaved") });
      } catch (error) {
        setConfigMsg({ type: "error", text: errorMessage(error, t("requestFailed")) });
      } finally {
        if (mounted.current) setConfigBusy(false);
      }
    };
    const saveCredentials = async (event) => {
      event.preventDefault();
      if (credentialsBusy || clearing) return;
      setCredentialsBusy(true);
      setCredentialsMsg(null);
      setTestMsg(null);
      try {
        const payload = {
          accessKeyId: credentials.accessKeyId.trim(),
          secretAccessKey: credentials.secretAccessKey.trim()
        };
        const sessionToken = credentials.sessionToken.trim();
        if (sessionToken) payload.sessionToken = sessionToken;
        const next = await rpc({ action: "credentials.save", credentials: payload });
        applyStatus(next);
        setCredentials(EMPTY_CREDENTIALS);
        setCredentialsMsg({ type: "ok", text: t("credsSaved") });
      } catch (error) {
        setCredentialsMsg({ type: "error", text: errorMessage(error, t("requestFailed")) });
      } finally {
        if (mounted.current) setCredentialsBusy(false);
      }
    };
    const clearCredentials = async () => {
      if (clearing || credentialsBusy) return;
      setClearing(true);
      setCredentialsMsg(null);
      setTestMsg(null);
      try {
        const next = await rpc({ action: "credentials.clear" });
        applyStatus(next);
        setCredentials(EMPTY_CREDENTIALS);
        setCredentialsMsg({ type: "ok", text: t("credsCleared") });
      } catch (error) {
        setCredentialsMsg({ type: "error", text: errorMessage(error, t("requestFailed")) });
      } finally {
        if (mounted.current) setClearing(false);
      }
    };
    const testConnection = async () => {
      if (testing || credentialsBusy || clearing) return;
      setTesting(true);
      setTestMsg(null);
      try {
        await rpc({ action: "test" });
        setTestMsg({ type: "ok", text: t("testSuccess") });
      } catch (error) {
        setTestMsg({ type: "error", text: errorMessage(error, t("requestFailed")) });
      } finally {
        if (mounted.current) setTesting(false);
      }
    };
    const configured = Boolean(status && status.ready);
    const credentialsExist = Boolean(status && status.credentials && status.credentials.exists);
    const credentialHint = status && status.credentials && status.credentials.hint;
    const missing = [];
    if (status && !status.config.bucket) missing.push(t("missingBucket"));
    if (status && !credentialsExist) missing.push(t("missingCredentials"));
    const disabled = credentialsBusy || clearing;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-root" }, /* @__PURE__ */ import_react.default.createElement("section", { className: "dsh-s3-hero" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-hero-icon" }, /* @__PURE__ */ import_react.default.createElement(S3Logo, { size: 27 })), /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-hero-copy" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-title-row" }, /* @__PURE__ */ import_react.default.createElement("h2", { className: "dsh-s3-title" }, t("title")), status ? /* @__PURE__ */ import_react.default.createElement("span", { className: `dsh-s3-chip ${configured ? "ready" : "waiting"}` }, configured ? t("statusReady") : t("statusWaiting")) : null), /* @__PURE__ */ import_react.default.createElement("p", { className: "dsh-s3-subtitle" }, t("subtitle")))), loading && !status ? /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-card" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-skeleton" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-spinner" }), t("loading"))) : loadError && !status ? /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-notice error", role: "alert" }, /* @__PURE__ */ import_react.default.createElement("span", null, t("loadFailed"), ": ", loadError), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "dsh-s3-btn ghost small", onClick: load }, t("retry"))) : status && config ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, loadError ? /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-notice error", role: "alert" }, /* @__PURE__ */ import_react.default.createElement("span", null, t("loadFailed"), ": ", loadError), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "dsh-s3-btn ghost small", onClick: load }, t("retry"))) : null, !configured && missing.length > 0 ? /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-notice warn", role: "status" }, /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("strong", null, t("missingNeeded")), " ", missing.join(" \xB7 "))) : null, /* @__PURE__ */ import_react.default.createElement("section", { className: "dsh-s3-card", "aria-labelledby": "dsh-s3-config-title" }, /* @__PURE__ */ import_react.default.createElement("header", { className: "dsh-s3-card-head" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-step" }, "01"), /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("h3", { className: "dsh-s3-card-title", id: "dsh-s3-config-title" }, t("configTitle")), /* @__PURE__ */ import_react.default.createElement("p", { className: "dsh-s3-card-desc" }, t("configDesc")))), /* @__PURE__ */ import_react.default.createElement("form", { className: "dsh-s3-card-body", onSubmit: saveConfig, noValidate: true }, /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-grid" }, /* @__PURE__ */ import_react.default.createElement(Field, { label: t("endpointLabel"), optional: t("optional"), htmlFor: "dsh-s3-endpoint", hint: t("endpointHint"), wide: true }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-endpoint",
        className: "dsh-s3-input",
        type: "url",
        value: config.endpoint,
        onChange: (event) => updateConfig("endpoint", event.target.value),
        placeholder: t("endpointPlaceholder"),
        disabled: configBusy,
        autoComplete: "off",
        spellCheck: false
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("regionLabel"), htmlFor: "dsh-s3-region", hint: t("regionHint") }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-region",
        className: "dsh-s3-input",
        type: "text",
        value: config.region,
        onChange: (event) => updateConfig("region", event.target.value),
        placeholder: "us-east-1",
        disabled: configBusy,
        autoComplete: "off",
        spellCheck: false
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("bucketLabel"), htmlFor: "dsh-s3-bucket" }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-bucket",
        className: "dsh-s3-input",
        type: "text",
        value: config.bucket,
        onChange: (event) => updateConfig("bucket", event.target.value),
        placeholder: t("bucketPlaceholder"),
        disabled: configBusy,
        autoComplete: "off",
        spellCheck: false
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("rootPrefixLabel"), optional: t("optional"), htmlFor: "dsh-s3-prefix", hint: t("rootPrefixHint") }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-prefix",
        className: "dsh-s3-input",
        type: "text",
        value: config.rootPrefix,
        onChange: (event) => updateConfig("rootPrefix", event.target.value),
        placeholder: t("rootPrefixPlaceholder"),
        disabled: configBusy,
        autoComplete: "off",
        spellCheck: false
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("publicBaseUrlLabel"), optional: t("optional"), htmlFor: "dsh-s3-public-base", hint: t("publicBaseUrlHint") }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-public-base",
        className: "dsh-s3-input",
        type: "url",
        value: config.publicBaseUrl,
        onChange: (event) => updateConfig("publicBaseUrl", event.target.value),
        placeholder: t("publicBaseUrlPlaceholder"),
        disabled: configBusy,
        autoComplete: "off",
        spellCheck: false
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("defaultLinkModeLabel"), htmlFor: "dsh-s3-link-mode", hint: t("defaultLinkModeHint") }, /* @__PURE__ */ import_react.default.createElement(
      "select",
      {
        id: "dsh-s3-link-mode",
        className: "dsh-s3-select",
        value: config.defaultLinkMode,
        onChange: (event) => updateConfig("defaultLinkMode", event.target.value),
        disabled: configBusy
      },
      /* @__PURE__ */ import_react.default.createElement("option", { value: "auto" }, t("modeAutoLabel")),
      /* @__PURE__ */ import_react.default.createElement("option", { value: "public" }, t("modePublic")),
      /* @__PURE__ */ import_react.default.createElement("option", { value: "signed" }, t("modeSigned"))
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("defaultExpiresLabel"), htmlFor: "dsh-s3-expires", hint: t("defaultExpiresHint") }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-expires",
        className: "dsh-s3-input",
        type: "number",
        min: "60",
        max: "604800",
        step: "60",
        value: config.defaultExpiresSeconds,
        onChange: (event) => updateConfig("defaultExpiresSeconds", event.target.value),
        disabled: configBusy
      }
    )), /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-field wide" }, /* @__PURE__ */ import_react.default.createElement("label", { className: "dsh-s3-check" }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        type: "checkbox",
        checked: Boolean(config.forcePathStyle),
        onChange: (event) => updateConfig("forcePathStyle", event.target.checked),
        disabled: configBusy
      }
    ), /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("strong", null, t("forcePathStyleLabel")), /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-hint" }, t("forcePathStyleHint")))))), /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "submit", className: "dsh-s3-btn primary", disabled: configBusy }, configBusy ? t("saving") : t("saveConfig")), /* @__PURE__ */ import_react.default.createElement(Message, { message: configMsg })))), /* @__PURE__ */ import_react.default.createElement("section", { className: "dsh-s3-card", "aria-labelledby": "dsh-s3-credentials-title" }, /* @__PURE__ */ import_react.default.createElement("header", { className: "dsh-s3-card-head" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-step" }, "02"), /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("h3", { className: "dsh-s3-card-title", id: "dsh-s3-credentials-title" }, t("credentialsTitle")), /* @__PURE__ */ import_react.default.createElement("p", { className: "dsh-s3-card-desc" }, t("credentialsDesc")))), /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-card-body" }, /* @__PURE__ */ import_react.default.createElement("div", { className: `dsh-s3-cred-state ${credentialsExist ? "saved" : ""}` }, /* @__PURE__ */ import_react.default.createElement("span", { className: "dot" }), /* @__PURE__ */ import_react.default.createElement("span", null, credentialsExist ? t("credSaved") : t("credMissing"), credentialsExist && credentialHint ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, " \xB7 ", /* @__PURE__ */ import_react.default.createElement("code", null, credentialHint)) : null)), /* @__PURE__ */ import_react.default.createElement("p", { className: "dsh-s3-hint" }, credentialsExist ? t("credHintReady") : t("credHintMissing")), /* @__PURE__ */ import_react.default.createElement("form", { onSubmit: saveCredentials, noValidate: true, style: { display: "flex", flexDirection: "column", gap: "15px" } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-grid" }, /* @__PURE__ */ import_react.default.createElement(Field, { label: t("accessKeyLabel"), htmlFor: "dsh-s3-access-key" }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        id: "dsh-s3-access-key",
        className: "dsh-s3-input",
        type: "text",
        value: credentials.accessKeyId,
        onChange: (event) => updateCredentials("accessKeyId", event.target.value),
        placeholder: credentialsExist ? t("accessKeyPlaceholderSaved") : t("accessKeyPlaceholder"),
        disabled,
        autoComplete: "off",
        spellCheck: false
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("secretLabel"), htmlFor: "dsh-s3-secret-key" }, /* @__PURE__ */ import_react.default.createElement(
      SecretInput,
      {
        id: "dsh-s3-secret-key",
        value: credentials.secretAccessKey,
        onChange: (event) => updateCredentials("secretAccessKey", event.target.value),
        placeholder: credentialsExist ? t("secretPlaceholderSaved") : t("secretPlaceholder"),
        show: showSecret,
        onToggle: () => setShowSecret((value) => !value),
        showLabel: t("show"),
        hideLabel: t("hide"),
        disabled
      }
    )), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("sessionTokenLabel"), optional: t("optional"), htmlFor: "dsh-s3-session-token", wide: true }, /* @__PURE__ */ import_react.default.createElement(
      SecretInput,
      {
        id: "dsh-s3-session-token",
        value: credentials.sessionToken,
        onChange: (event) => updateCredentials("sessionToken", event.target.value),
        placeholder: credentialsExist ? t("sessionTokenPlaceholderSaved") : t("sessionTokenPlaceholder"),
        show: showToken,
        onToggle: () => setShowToken((value) => !value),
        showLabel: t("show"),
        hideLabel: t("hide"),
        disabled
      }
    ))), /* @__PURE__ */ import_react.default.createElement("div", { className: "dsh-s3-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "submit", className: "dsh-s3-btn primary", disabled }, credentialsBusy ? t("saving") : t("saveCredentials")), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "dsh-s3-btn ghost", onClick: clearCredentials, disabled: !credentialsExist || disabled }, clearing ? t("clearing") : t("clearCredentials")), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "dsh-s3-btn ghost", onClick: testConnection, disabled: !configured || testing || disabled }, testing ? t("testing") : t("testConnection"))), /* @__PURE__ */ import_react.default.createElement(Message, { message: credentialsMsg }), /* @__PURE__ */ import_react.default.createElement(Message, { message: testMsg }))))) : null, /* @__PURE__ */ import_react.default.createElement("footer", { className: "dsh-s3-footer" }, /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("span", null, t("footerNote")), /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-tools" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-tool-tag" }, "s3_upload"), /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-tool-tag" }, "s3_get_link"), /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-tool-tag" }, "s3_list"), /* @__PURE__ */ import_react.default.createElement("span", { className: "dsh-s3-tool-tag" }, "s3_status"))), /* @__PURE__ */ import_react.default.createElement("span", null, t("footerPrivacy"))));
  }
  var inject = ["slots", "locale", "connection"];
  function apply(ctx) {
    const t = ctx.locale.bind(NS);
    ctx.effect(() => ctx.locale.register(NS, { zh: zh_default, en: en_default }));
    ctx.effect(() => {
      const style = document.createElement("style");
      style.setAttribute("data-dsh-s3-storage", "");
      style.textContent = STYLE_TEXT;
      document.head.appendChild(style);
      return () => style.remove();
    });
    const rpc = createRpc(ctx);
    ctx.slots.inject("settings.section.icon", () => ctx.slots.register(
      { name: "settings.section.icon", id: "s3-storage" },
      () => /* @__PURE__ */ import_react.default.createElement("span", { style: { display: "inline-flex" } }, /* @__PURE__ */ import_react.default.createElement(S3Logo, { size: 20 }))
    ));
    ctx.slots.inject("settings.section", () => ctx.slots.register(
      { name: "settings.section", id: "s3-storage", order: 36, label: () => t("navLabel"), locale: NS },
      () => /* @__PURE__ */ import_react.default.createElement(S3Settings, { rpc, t })
    ));
  }

    return module.exports;
  },
});
