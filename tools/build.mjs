import {build,transform} from 'esbuild'
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {deflateSync} from 'node:zlib'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const text=p=>readFile(p,'utf8')
const js=await build({entryPoints:['src/main.js'],write:false,bundle:true,minify:true,format:'iife',target:['es2022'],loader:{'.mp3':'dataurl'},legalComments:'none'})
let css='',credit='KNELL · The Tenth Toll · v1.1.0\nOriginal game, 3D models, environment and visual effects. Music and toll created with Sound.\n\nThird-party licenses\n\nThree.js\n'+await text('node_modules/three/LICENSE')
for(const [font,folder,weight] of [['Cormorant Garamond','cormorant-garamond',600],['Alegreya Sans','alegreya-sans',500],['Alegreya Sans','alegreya-sans',700]]){
 const dir='node_modules/@fontsource/'+folder
 if(weight!==700)credit+='\n\n'+font+'\n'+await text(dir+'/LICENSE')
 for(const cs of ['latin','cyrillic']){
  const data=(await readFile(`${dir}/files/${folder}-${cs}-${weight}-normal.woff2`)).toString('base64')
  const range=cs==='latin'?'U+0000-03FF,U+2000-FFFF':'U+0400-052F,U+2116'
  css+=`@font-face{font-family:'${font}';font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2');unicode-range:${range}}`
 }
}
const grain=`<svg viewBox="0 0 180 180" width="180" height="180" xmlns="http://www.w3.org/2000/svg"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="1"/></svg>`
css+=':root{--grain:url(data:image/svg+xml;base64,'+Buffer.from(grain).toString('base64')+')}'
css+=(await transform(await text('src/style.css')+'\n'+await text('src/atlas.css'),{loader:'css',minify:true})).code
const page=(await text('src/page.html')).replace('__STYLE__',()=>css)
 .replace('__CREDITS__',()=>credit.replaceAll('&','&amp;').replaceAll('<','&lt;'))
 .replace('__JAVASCRIPT__',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('release',{recursive:true})
await writeFile('release/index.next',page)
await rename('release/index.next','release/index.html')
console.log('release/index.html · '+(Buffer.byteLength(page)/1048576).toFixed(2)+' MiB · '+(deflateSync(page).length/1048576).toFixed(2)+' MiB compressed')

