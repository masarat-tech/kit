// Phase 0: classify every source file of vue-starter-project and compare it with the other starters.
// Read-only on the starters. Run from the workspace root: node kit-planning/build-manifest.mjs
import {readdirSync,statSync,readFileSync,writeFileSync} from 'fs'
import {join,basename,relative,sep} from 'path'
import {createHash} from 'crypto'

const SKIP=new Set(['node_modules','dist','.turbo','.nuxt','.output','.git'])
const walk=(d,o=[])=>{for(const f of readdirSync(d)){if(SKIP.has(f))continue;const p=join(d,f);statSync(p).isDirectory()?walk(p,o):o.push(p)}return o}
const md5=s=>createHash('md5').update(s).digest('hex')
const norm=s=>s.replace(/^\s*(import|export)[^;\n]*from\s+['"][^'"]+['"];?\s*$/gm,'').replace(/\s+/g,' ').trim()
const EXT=/\.(vue|ts|css|json)$/

const SOURCES={
  vue:['vue-starter-project/src'],
  nuxt:['nuxt-starter-project/src'],
  ddd:['vue-domain-driven-starter-project/src'],
  mono:['vue-monorepo-starter-project/packages/core/src','vue-monorepo-starter-project/packages/ui/src','vue-monorepo-starter-project/apps/base-template/src'],
}
const load=dirs=>dirs.flatMap(d=>walk(d).filter(f=>EXT.test(f)).map(f=>{const t=readFileSync(f,'utf8');return{f,rel:relative(d,f).split(sep).join('/'),b:basename(f),raw:md5(t),n:md5(norm(t)),t}}))
const data=Object.fromEntries(Object.entries(SOURCES).map(([k,v])=>[k,load(v)]))

const IMPORT_RE=/from\s+['"]([^'"]+)['"]/g
const importsOf=t=>[...t.matchAll(IMPORT_RE)].map(m=>m[1])
const FLAGS=[
  ['vue',/^(vue|@vueuse\/)/],['router',/^vue-router/],['pinia',/^pinia/],['tanstack',/^@tanstack\//],
  ['axios',/^axios/],['i18n',/^vue-i18n|\/i18n$|@nuxtjs\/i18n/],['toast',/vue-sonner/],['forms',/^(vee-validate|@vee-validate|yup)/],
  ['reka',/^reka-ui/],['ziggy',/^ziggy-js/],
]
const APP_RE=/^@\/(stores|config|lib\/api|utils\/toast|modules|router|composables\/use(Auth|Can)|lib\/test-ids|constants)/

function layer(rel,t){
  if(/^css\//.test(rel)) return 'B-tokens'
  if(/^locales\//.test(rel)) return 'app-locales'
  if(/^modules\/doc\//.test(rel)) return 'docs-showcase'
  if(/^modules\//.test(rel)) return 'app-feature'
  if(/^(pages|layouts|router|plugins|middleware)\//.test(rel)||/^(App\.vue|main\.ts|i18n\.config\.ts)$/.test(rel)) return 'app-wiring'
  if(/^stores\//.test(rel)) return 'app-state'
  if(/^assets\//.test(rel)) return 'assets'
  if(/^components\//.test(rel)) return 'E-component'
  if(/^composables\//.test(rel)) return 'D-composable'
  if(/^(types|constants)\//.test(rel)) return 'C-types-constants'
  if(/^(utils|lib)\//.test(rel)) return 'C-or-binding'
  if(/^config\//.test(rel)) return 'app-config'
  return 'other'
}
function coupling(t){
  const imps=importsOf(t),fl=new Set()
  for(const i of imps){for(const [n,re] of FLAGS)if(re.test(i))fl.add(n);if(APP_RE.test(i))fl.add('APP')}
  if(/\.vue$/.test('')) {}
  const libs=[...fl].filter(x=>x!=='vue'&&x!=='APP')
  let tier
  if(fl.has('APP')) tier='app-coupled'
  else if(libs.length) tier='lib-bound'
  else if(fl.has('vue')) tier='vue-only'
  else tier='agnostic'
  return {tier,flags:[...fl].sort().join('|')}
}

const status=(x,o)=>{
  const rawM=data[o].find(y=>y.raw===x.raw); if(rawM) return 'identical'
  const nM=data[o].find(y=>y.n===x.n); if(nM) return 'imports-only'
  return data[o].some(y=>y.b===x.b)?'diverged':'missing'
}
const rows=data.vue.map(x=>{
  const c=coupling(x.t),lay=layer(x.rel,x.t)
  const st=['nuxt','ddd','mono'].map(o=>status(x,o))
  return {path:x.rel,layer:lay,tier:c.tier,flags:c.flags,lines:x.t.split('\n').length,nuxt:st[0],ddd:st[1],mono:st[2]}
})
const csv=['path,layer,tier,flags,lines,nuxt,ddd,monorepo',...rows.map(r=>[r.path,r.layer,r.tier,r.flags,r.lines,r.nuxt,r.ddd,r.mono].join(','))].join('\n')
writeFileSync('kit-planning/manifest.csv',csv)

// unique to other repos (basename not in vue)
const vueNames=new Set(data.vue.map(x=>x.b))
const only={}
for(const o of ['nuxt','ddd','mono'])only[o]=data[o].filter(y=>!vueNames.has(y.b)&&!/\.(json)$/.test(y.b)).map(y=>y.rel)
writeFileSync('kit-planning/unique-to-others.json',JSON.stringify(only,null,1))

// summaries
const tab=(key,keys2)=>{const m={};for(const r of rows){m[r[key]]??={};for(const k of keys2){(m[r[key]][k]??={});m[r[key]][k][r[k]]=(m[r[key]][k][r[k]]||0)+1}}return m}
const group=(f)=>{const m={};for(const r of rows){const k=f(r);m[k]=(m[k]||0)+1}return m}
const by=(a,b)=>{const m={};for(const r of rows){m[r[a]]??={};m[r[a]][r[b]]=(m[r[a]][r[b]]||0)+1}return m}
const out={total:rows.length,byLayer:group(r=>r.layer),layerXtier:by('layer','tier'),layerXnuxt:by('layer','nuxt'),layerXddd:by('layer','ddd'),layerXmono:by('layer','mono'),
  uniqueCounts:Object.fromEntries(Object.entries(only).map(([k,v])=>[k,v.length])),
  over300:rows.filter(r=>r.lines>300&&!r.path.startsWith('modules/doc')).map(r=>`${r.path}:${r.lines}`)}
writeFileSync('kit-planning/summary.json',JSON.stringify(out,null,1))
console.log(JSON.stringify(out,null,1))
