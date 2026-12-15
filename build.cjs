const fs=require('node:fs'),es=require('esbuild'),path=require('node:path')
const read=name=>fs.readFileSync(name,'utf8')
const nm=path.dirname(path.dirname(require.resolve('esbuild/package.json')))
const compile=(name,platform)=>es.buildSync({entryPoints:['src/'+name+'.js'],bundle:true,minify:platform==='browser',write:false,platform,nodePaths:[nm],target:platform==='browser'?'es2020':'node20'}).outputFiles[0].text
const font=fs.readFileSync(nm+'/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2').toString('base64')
const html=read('src/page.html').replace('FONT_DATA',font).replace('APP_JS',()=>compile('app','browser').replace(/<\/script/gi,'<\\/script'))
fs.writeFileSync('public/index.html',html)
fs.writeFileSync('server.cjs',compile('server','node'))

