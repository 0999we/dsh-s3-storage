import React, { useCallback, useEffect, useRef, useState } from 'react'
import zh from '../locale/zh.json'
import en from '../locale/en.json'
import { STYLE_TEXT } from './styles.js'

const NS = 'dsh-s3-storage'
const EMPTY_CREDENTIALS = { accessKeyId: '', secretAccessKey: '', sessionToken: '' }

function errorMessage(error, fallback) {
  if (!error) return fallback
  if (typeof error === 'string') return error
  if (typeof error.message === 'string' && error.message.length > 0) return error.message
  return fallback
}

function createRpc(ctx) {
  return async (request, signal) => {
    const connection = typeof ctx.get === 'function' ? ctx.get('connection') : ctx.connection
    if (!connection || !connection.rpc || typeof connection.rpc.call !== 'function') {
      throw new Error('DSH connection is not available. Reload the page and try again.')
    }
    let envelope
    try {
      envelope = await connection.rpc.call('/api', 's3Ops/request', { args: { request } }, signal)
    } catch (error) {
      throw new Error(errorMessage(error, 'Request failed'))
    }
    if (!envelope || envelope.ok !== true) {
      throw new Error(errorMessage(envelope && envelope.error, 'Request failed'))
    }
    return envelope.value
  }
}

function S3Logo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 18h10a4 4 0 0 0 .8-7.92A5.5 5.5 0 0 0 7.1 8.6 4 4 0 0 0 7 18Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 16V10m0 0-2.3 2.3M12 10l2.3 2.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Field({ label, optional, hint, wide, htmlFor, children }) {
  return (
    <div className={wide ? 'dsh-s3-field wide' : 'dsh-s3-field'}>
      <label className="dsh-s3-label" htmlFor={htmlFor}>
        <span>{label}</span>
        {optional ? <span className="optional">{optional}</span> : null}
      </label>
      {children}
      {hint ? <p className="dsh-s3-hint">{hint}</p> : null}
    </div>
  )
}

function SecretInput({ id, value, onChange, placeholder, show, onToggle, showLabel, hideLabel, disabled }) {
  return (
    <div className="dsh-s3-secret-wrap">
      <input
        id={id}
        className="dsh-s3-input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="new-password"
        spellCheck={false}
      />
      <button type="button" className="dsh-s3-reveal" onClick={onToggle} disabled={disabled} aria-label={show ? hideLabel : showLabel}>
        {show ? hideLabel : showLabel}
      </button>
    </div>
  )
}

function Message({ message }) {
  if (!message) return null
  return <div className={`dsh-s3-message ${message.type}`} role="status">{message.text}</div>
}

function S3Settings({ rpc, t }) {
  const [status, setStatus] = useState(null)
  const [config, setConfig] = useState(null)
  const [credentials, setCredentials] = useState(EMPTY_CREDENTIALS)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [configBusy, setConfigBusy] = useState(false)
  const [credentialsBusy, setCredentialsBusy] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [testing, setTesting] = useState(false)
  const [configMsg, setConfigMsg] = useState(null)
  const [credentialsMsg, setCredentialsMsg] = useState(null)
  const [testMsg, setTestMsg] = useState(null)
  const [showSecret, setShowSecret] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const applyStatus = useCallback((next) => {
    if (!mounted.current || !next || !next.config) return
    setStatus(next)
    setConfig({
      ...next.config,
      defaultExpiresSeconds: String(next.config.defaultExpiresSeconds ?? 3600),
    })
    setLoadError('')
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const next = await rpc({ action: 'status' })
      applyStatus(next)
    } catch (error) {
      if (mounted.current) setLoadError(errorMessage(error, t('requestFailed')))
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [rpc, applyStatus, t])

  useEffect(() => { load() }, [load])

  const updateConfig = (key, value) => {
    setConfig((previous) => previous ? { ...previous, [key]: value } : previous)
    setConfigMsg(null)
  }

  const updateCredentials = (key, value) => {
    setCredentials((previous) => ({ ...previous, [key]: value }))
    setCredentialsMsg(null)
  }

  const saveConfig = async (event) => {
    event.preventDefault()
    if (configBusy || !config) return
    setConfigBusy(true)
    setConfigMsg(null)
    try {
      const next = await rpc({
        action: 'config.save',
        config: {
          ...config,
          endpoint: config.endpoint.trim(),
          region: config.region.trim(),
          bucket: config.bucket.trim(),
          rootPrefix: config.rootPrefix.trim(),
          publicBaseUrl: config.publicBaseUrl.trim(),
          defaultExpiresSeconds: Number(config.defaultExpiresSeconds),
        },
      })
      applyStatus(next)
      setTestMsg(null)
      setConfigMsg({ type: 'ok', text: t('configSaved') })
    } catch (error) {
      setConfigMsg({ type: 'error', text: errorMessage(error, t('requestFailed')) })
    } finally {
      if (mounted.current) setConfigBusy(false)
    }
  }

  const saveCredentials = async (event) => {
    event.preventDefault()
    if (credentialsBusy || clearing) return
    setCredentialsBusy(true)
    setCredentialsMsg(null)
    setTestMsg(null)
    try {
      const payload = {
        accessKeyId: credentials.accessKeyId.trim(),
        secretAccessKey: credentials.secretAccessKey.trim(),
      }
      const sessionToken = credentials.sessionToken.trim()
      if (sessionToken) payload.sessionToken = sessionToken
      const next = await rpc({ action: 'credentials.save', credentials: payload })
      applyStatus(next)
      setCredentials(EMPTY_CREDENTIALS)
      setCredentialsMsg({ type: 'ok', text: t('credsSaved') })
    } catch (error) {
      setCredentialsMsg({ type: 'error', text: errorMessage(error, t('requestFailed')) })
    } finally {
      if (mounted.current) setCredentialsBusy(false)
    }
  }

  const clearCredentials = async () => {
    if (clearing || credentialsBusy) return
    setClearing(true)
    setCredentialsMsg(null)
    setTestMsg(null)
    try {
      const next = await rpc({ action: 'credentials.clear' })
      applyStatus(next)
      setCredentials(EMPTY_CREDENTIALS)
      setCredentialsMsg({ type: 'ok', text: t('credsCleared') })
    } catch (error) {
      setCredentialsMsg({ type: 'error', text: errorMessage(error, t('requestFailed')) })
    } finally {
      if (mounted.current) setClearing(false)
    }
  }

  const testConnection = async () => {
    if (testing || credentialsBusy || clearing) return
    setTesting(true)
    setTestMsg(null)
    try {
      await rpc({ action: 'test' })
      setTestMsg({ type: 'ok', text: t('testSuccess') })
    } catch (error) {
      setTestMsg({ type: 'error', text: errorMessage(error, t('requestFailed')) })
    } finally {
      if (mounted.current) setTesting(false)
    }
  }

  const configured = Boolean(status && status.ready)
  const credentialsExist = Boolean(status && status.credentials && status.credentials.exists)
  const credentialHint = status && status.credentials && status.credentials.hint
  const missing = []
  if (status && !status.config.bucket) missing.push(t('missingBucket'))
  if (status && !credentialsExist) missing.push(t('missingCredentials'))
  const disabled = credentialsBusy || clearing

  return (
    <div className="dsh-s3-root">
      <section className="dsh-s3-hero">
        <div className="dsh-s3-hero-icon"><S3Logo size={27} /></div>
        <div className="dsh-s3-hero-copy">
          <div className="dsh-s3-title-row">
            <h2 className="dsh-s3-title">{t('title')}</h2>
            {status ? (
              <span className={`dsh-s3-chip ${configured ? 'ready' : 'waiting'}`}>
                {configured ? t('statusReady') : t('statusWaiting')}
              </span>
            ) : null}
          </div>
          <p className="dsh-s3-subtitle">{t('subtitle')}</p>
        </div>
      </section>

      {loading && !status ? (
        <div className="dsh-s3-card">
          <div className="dsh-s3-skeleton"><span className="dsh-s3-spinner" />{t('loading')}</div>
        </div>
      ) : loadError && !status ? (
        <div className="dsh-s3-notice error" role="alert">
          <span>{t('loadFailed')}: {loadError}</span>
          <button type="button" className="dsh-s3-btn ghost small" onClick={load}>{t('retry')}</button>
        </div>
      ) : status && config ? (
        <>
          {loadError ? (
            <div className="dsh-s3-notice error" role="alert">
              <span>{t('loadFailed')}: {loadError}</span>
              <button type="button" className="dsh-s3-btn ghost small" onClick={load}>{t('retry')}</button>
            </div>
          ) : null}
          {!configured && missing.length > 0 ? (
            <div className="dsh-s3-notice warn" role="status">
              <span><strong>{t('missingNeeded')}</strong> {missing.join(' · ')}</span>
            </div>
          ) : null}

          <section className="dsh-s3-card" aria-labelledby="dsh-s3-config-title">
            <header className="dsh-s3-card-head">
              <span className="dsh-s3-step">01</span>
              <div>
                <h3 className="dsh-s3-card-title" id="dsh-s3-config-title">{t('configTitle')}</h3>
                <p className="dsh-s3-card-desc">{t('configDesc')}</p>
              </div>
            </header>
            <form className="dsh-s3-card-body" onSubmit={saveConfig} noValidate>
              <div className="dsh-s3-grid">
                <Field label={t('endpointLabel')} optional={t('optional')} htmlFor="dsh-s3-endpoint" hint={t('endpointHint')} wide>
                  <input
                    id="dsh-s3-endpoint"
                    className="dsh-s3-input"
                    type="url"
                    value={config.endpoint}
                    onChange={(event) => updateConfig('endpoint', event.target.value)}
                    placeholder={t('endpointPlaceholder')}
                    disabled={configBusy}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>
                <Field label={t('regionLabel')} htmlFor="dsh-s3-region" hint={t('regionHint')}>
                  <input
                    id="dsh-s3-region"
                    className="dsh-s3-input"
                    type="text"
                    value={config.region}
                    onChange={(event) => updateConfig('region', event.target.value)}
                    placeholder="us-east-1"
                    disabled={configBusy}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>
                <Field label={t('bucketLabel')} htmlFor="dsh-s3-bucket">
                  <input
                    id="dsh-s3-bucket"
                    className="dsh-s3-input"
                    type="text"
                    value={config.bucket}
                    onChange={(event) => updateConfig('bucket', event.target.value)}
                    placeholder={t('bucketPlaceholder')}
                    disabled={configBusy}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>
                <Field label={t('rootPrefixLabel')} optional={t('optional')} htmlFor="dsh-s3-prefix" hint={t('rootPrefixHint')}>
                  <input
                    id="dsh-s3-prefix"
                    className="dsh-s3-input"
                    type="text"
                    value={config.rootPrefix}
                    onChange={(event) => updateConfig('rootPrefix', event.target.value)}
                    placeholder={t('rootPrefixPlaceholder')}
                    disabled={configBusy}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>
                <Field label={t('publicBaseUrlLabel')} optional={t('optional')} htmlFor="dsh-s3-public-base" hint={t('publicBaseUrlHint')}>
                  <input
                    id="dsh-s3-public-base"
                    className="dsh-s3-input"
                    type="url"
                    value={config.publicBaseUrl}
                    onChange={(event) => updateConfig('publicBaseUrl', event.target.value)}
                    placeholder={t('publicBaseUrlPlaceholder')}
                    disabled={configBusy}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>
                <Field label={t('defaultLinkModeLabel')} htmlFor="dsh-s3-link-mode" hint={t('defaultLinkModeHint')}>
                  <select
                    id="dsh-s3-link-mode"
                    className="dsh-s3-select"
                    value={config.defaultLinkMode}
                    onChange={(event) => updateConfig('defaultLinkMode', event.target.value)}
                    disabled={configBusy}
                  >
                    <option value="auto">{t('modeAutoLabel')}</option>
                    <option value="public">{t('modePublic')}</option>
                    <option value="signed">{t('modeSigned')}</option>
                  </select>
                </Field>
                <Field label={t('defaultExpiresLabel')} htmlFor="dsh-s3-expires" hint={t('defaultExpiresHint')}>
                  <input
                    id="dsh-s3-expires"
                    className="dsh-s3-input"
                    type="number"
                    min="60"
                    max="604800"
                    step="60"
                    value={config.defaultExpiresSeconds}
                    onChange={(event) => updateConfig('defaultExpiresSeconds', event.target.value)}
                    disabled={configBusy}
                  />
                </Field>
                <div className="dsh-s3-field wide">
                  <label className="dsh-s3-check">
                    <input
                      type="checkbox"
                      checked={Boolean(config.forcePathStyle)}
                      onChange={(event) => updateConfig('forcePathStyle', event.target.checked)}
                      disabled={configBusy}
                    />
                    <span>
                      <strong>{t('forcePathStyleLabel')}</strong>
                      <span className="dsh-s3-hint">{t('forcePathStyleHint')}</span>
                    </span>
                  </label>
                </div>
              </div>
              <div className="dsh-s3-actions">
                <button type="submit" className="dsh-s3-btn primary" disabled={configBusy}>
                  {configBusy ? t('saving') : t('saveConfig')}
                </button>
                <Message message={configMsg} />
              </div>
            </form>
          </section>

          <section className="dsh-s3-card" aria-labelledby="dsh-s3-credentials-title">
            <header className="dsh-s3-card-head">
              <span className="dsh-s3-step">02</span>
              <div>
                <h3 className="dsh-s3-card-title" id="dsh-s3-credentials-title">{t('credentialsTitle')}</h3>
                <p className="dsh-s3-card-desc">{t('credentialsDesc')}</p>
              </div>
            </header>
            <div className="dsh-s3-card-body">
              <div className={`dsh-s3-cred-state ${credentialsExist ? 'saved' : ''}`}>
                <span className="dot" />
                <span>
                  {credentialsExist ? t('credSaved') : t('credMissing')}
                  {credentialsExist && credentialHint ? <> · <code>{credentialHint}</code></> : null}
                </span>
              </div>
              <p className="dsh-s3-hint">{credentialsExist ? t('credHintReady') : t('credHintMissing')}</p>
              <form onSubmit={saveCredentials} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="dsh-s3-grid">
                  <Field label={t('accessKeyLabel')} htmlFor="dsh-s3-access-key">
                    <input
                      id="dsh-s3-access-key"
                      className="dsh-s3-input"
                      type="text"
                      value={credentials.accessKeyId}
                      onChange={(event) => updateCredentials('accessKeyId', event.target.value)}
                      placeholder={credentialsExist ? t('accessKeyPlaceholderSaved') : t('accessKeyPlaceholder')}
                      disabled={disabled}
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </Field>
                  <Field label={t('secretLabel')} htmlFor="dsh-s3-secret-key">
                    <SecretInput
                      id="dsh-s3-secret-key"
                      value={credentials.secretAccessKey}
                      onChange={(event) => updateCredentials('secretAccessKey', event.target.value)}
                      placeholder={credentialsExist ? t('secretPlaceholderSaved') : t('secretPlaceholder')}
                      show={showSecret}
                      onToggle={() => setShowSecret((value) => !value)}
                      showLabel={t('show')}
                      hideLabel={t('hide')}
                      disabled={disabled}
                    />
                  </Field>
                  <Field label={t('sessionTokenLabel')} optional={t('optional')} htmlFor="dsh-s3-session-token" wide>
                    <SecretInput
                      id="dsh-s3-session-token"
                      value={credentials.sessionToken}
                      onChange={(event) => updateCredentials('sessionToken', event.target.value)}
                      placeholder={credentialsExist ? t('sessionTokenPlaceholderSaved') : t('sessionTokenPlaceholder')}
                      show={showToken}
                      onToggle={() => setShowToken((value) => !value)}
                      showLabel={t('show')}
                      hideLabel={t('hide')}
                      disabled={disabled}
                    />
                  </Field>
                </div>
                <div className="dsh-s3-actions">
                  <button type="submit" className="dsh-s3-btn primary" disabled={disabled}>
                    {credentialsBusy ? t('saving') : t('saveCredentials')}
                  </button>
                  <button type="button" className="dsh-s3-btn ghost" onClick={clearCredentials} disabled={!credentialsExist || disabled}>
                    {clearing ? t('clearing') : t('clearCredentials')}
                  </button>
                  <button type="button" className="dsh-s3-btn ghost" onClick={testConnection} disabled={!configured || testing || disabled}>
                    {testing ? t('testing') : t('testConnection')}
                  </button>
                </div>
                <Message message={credentialsMsg} />
                <Message message={testMsg} />
              </form>
            </div>
          </section>
        </>
      ) : null}

      <footer className="dsh-s3-footer">
        <div>
          <span>{t('footerNote')}</span>
          <span className="dsh-s3-tools">
            <span className="dsh-s3-tool-tag">s3_upload</span>
            <span className="dsh-s3-tool-tag">s3_get_link</span>
            <span className="dsh-s3-tool-tag">s3_list</span>
            <span className="dsh-s3-tool-tag">s3_status</span>
          </span>
        </div>
        <span>{t('footerPrivacy')}</span>
      </footer>
    </div>
  )
}

export const inject = ['slots', 'locale', 'connection']

export function apply(ctx) {
  const t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, { zh, en }))
  ctx.effect(() => {
    const style = document.createElement('style')
    style.setAttribute('data-dsh-s3-storage', '')
    style.textContent = STYLE_TEXT
    document.head.appendChild(style)
    return () => style.remove()
  })
  const rpc = createRpc(ctx)
  ctx.slots.inject('settings.section.icon', () => ctx.slots.register(
    { name: 'settings.section.icon', id: 's3-storage' },
    () => <span style={{ display: 'inline-flex' }}><S3Logo size={20} /></span>,
  ))
  ctx.slots.inject('settings.section', () => ctx.slots.register(
    { name: 'settings.section', id: 's3-storage', order: 36, label: () => t('navLabel'), locale: NS },
    () => <S3Settings rpc={rpc} t={t} />,
  ))
}
