const {setTimeout:wait}=require('node:timers/promises')
const address='http://127.0.0.1:'+Number(process.env.PORT||1225)+'/'
async function ready(){
  try{
    const page=await fetch(address,{signal:AbortSignal.timeout(1800),redirect:'error'})
    return page.ok && (await page.text()).includes('我们的圣诞树')
  } catch {return false}
}
async function launch(open){
  if(!await ready()){
    process.argv.push('--lan')
    require('./server.cjs')
    for(let i=0;i<40;i++){
      if(await ready())return open(address)
      await wait(150)
    }
    throw Error('Could not load '+address)
  }
  return open(address)
}
module.exports=launch
if(require.main===module){
  launch(url=>{
    console.log('Ready: '+url)
    require('node:child_process').execFile('explorer.exe',[url],{windowsHide:true},err=>{
      if(err)console.log('Open the URL above in your browser.')
    })
  }).catch(err=>{console.error(err.message);process.exitCode=1})
}
