import {readFile,writeFile,mkdir} from 'node:fs/promises'
const get=p=>readFile(p,'utf8')
const code=await Promise.all(['core','lighting','effects','gl','engine','people','city','store','tower','motion','room','neon','salon','lounge','decor','audio','features','ui','workshop','probe','route','backup','play'].map(n=>get('src/'+n+'.js')))
const fonts=await Promise.all(['400Regular','700Bold'].map(async name=>{
 const data=(await readFile('fonts/'+name+'.woff')).toString('base64')
 return '@font-face{font-family:"Sore Sans";font-style:normal;font-weight:'+name.slice(0,3)+';src:url(data:font/woff;base64,'+data+') format("woff")}'
}))
const faces='/* '+(await get('fonts/OFL.txt'))+' */\n'+fonts.join('\n')
const html=(await get('template.html')).replace('/* FONTS */',()=>faces).replace('/* SCRIPT */',()=>code.join('\n').replace(/^export \{.*$/gm,'')).replace(/[ \t]+$/gm,'')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html)
await writeFile('Sore-Net-07.html',html)
