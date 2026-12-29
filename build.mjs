import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.dirname(fileURLToPath(import.meta.url))
const outdir = path.join(root, 'lib')
fs.mkdirSync(outdir, { recursive: true })

// Host side: a single ESM bundle. The AWS SDK and Cordis runtime are inlined so
// the installed plugin only depends on Node built-ins and the DSH host runtime.
await build({
  absWorkingDir: root,
  entryPoints: ['src/index.js'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
  banner: {
    js: "import { createRequire as __dshCreateRequire } from 'node:module'; const require = __dshCreateRequire(import.meta.url);",
  },
})

// Browser side: the desktop web client loads client plugins through the DSH
// module loader as `window.__ModuleLoader__.load({ id, factory })`.
const client = await build({
  absWorkingDir: root,
  entryPoints: ['src/client.jsx'],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'transform',
  external: ['react', 'react/*', 'react-dom', 'react-dom/*'],
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
})
const raw = client.outputFiles[0].text
const indented = raw.split('\n').map(line => (line ? `  ${line}` : line)).join('\n')
const wrapped = `/* dsh-s3-storage web client */\nwindow.__ModuleLoader__.load({\n  id: "dsh-s3-storage",\n  factory: (require) => {\n    var module = { exports: {} };\n    var exports = module.exports;\n${indented}\n    return module.exports;\n  },\n});\n`
fs.writeFileSync(path.join(outdir, 'client.js'), wrapped, 'utf8')

for (const name of ['index.js', 'client.js']) {
  const file = path.join(outdir, name)
  console.log(`${name}: ${(fs.statSync(file).size / 1024).toFixed(1)} KB`)
}
