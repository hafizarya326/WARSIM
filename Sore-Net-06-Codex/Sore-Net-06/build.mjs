import {readFile,writeFile,mkdir} from 'node:fs/promises'
const get=p=>readFile(p,'utf8')
const code=await Promise.all(['core','lighting','options','effects','materials','avatar','gl','engine','people','pose','crowd','district','street','avenue','city','store','chassis','tower','inspection','navigation','motion','room','neon','furnishings','interior-art','interior','salon','football','lounge','decor','audio','features','ui','workshop','probe','route','backup','front','expansion','terminal','play'].map(n=>get('src/'+n+'.js')))
const warga=(await readFile('assets/warga.glb')).toString('base64')
const fonts=await Promise.all(['400Regular','700Bold'].map(async name=>{
 const data=(await readFile('fonts/'+name+'.woff')).toString('base64')
 return '@font-face{font-family:"Sore Sans";font-style:normal;font-weight:'+name.slice(0,3)+';src:url(data:font/woff;base64,'+data+') format("woff")}'
}))
const faces='/* '+(await get('fonts/OFL.txt'))+' */\n'+fonts.join('\n')
const html=(await get('template.html')).replace('/* UI */',(await get('src/front.css'))+'\n'+await get('src/terminal.css')).replace('/* FONTS */',()=>faces).replace('/* SCRIPT */',()=>code.join('\n').replace('/* WARGA_GLB */',()=>warga).replace(/^export \{.*$/gm,'')).replace(/[ \t]+$/gm,'')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html)
await writeFile('Sore-Net-08.html',html)
