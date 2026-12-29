export const STYLE_TEXT = `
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
`
