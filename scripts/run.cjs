'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const ROOT=path.resolve(__dirname,'..'),RUNTIME=require('./runtime.json');
function launchArgs(args,env){const fullscreen=env.SteamGamepadUI==='1'||!!env.GAMESCOPE_WAYLAND_DISPLAY;return[ROOT,...(fullscreen&&!args.includes('--fullscreen')?['--fullscreen']:[]),...args];}
function digest(file){const hash=crypto.createHash('sha256'),fd=fs.openSync(file,'r'),buffer=Buffer.allocUnsafe(65536);try{let count;while((count=fs.readSync(fd,buffer,0,buffer.length,null))>0)hash.update(buffer.subarray(0,count));}finally{fs.closeSync(fd);}return hash.digest('hex');}
function verifyRuntime(executable,{spec=RUNTIME,platform=process.platform,arch=process.arch}={}){
 if(platform!==spec.platform||arch!==spec.arch)return{ok:false,code:'ERTFLIX_RUNTIME_PLATFORM_UNSUPPORTED'};
 try{
  if(typeof executable!=='string'||!path.isAbsolute(executable)||fs.readFileSync(path.join(path.dirname(executable),'version'),'utf8').trim()!==spec.version||digest(executable)!==spec.executableSha256||digest(path.join(path.dirname(executable),'libffmpeg.so'))!==spec.ffmpegSha256)throw new Error();
  return{ok:true,code:'ERTFLIX_RUNTIME_VERIFIED'};
 }catch{return{ok:false,code:'ERTFLIX_ECS_RUNTIME_MISSING'};}
}
function runElectron({executable,root=ROOT,args=[],env=process.env,spawnProcess=spawn}){
 return new Promise(resolve=>{
  const childEnv={...env,ERTFLIX_LAUNCHER_RESTART:'1'};delete childEnv.ELECTRON_RUN_AS_NODE;
  const backend=childEnv.DISPLAY?'x11':childEnv.WAYLAND_DISPLAY&&childEnv.XDG_RUNTIME_DIR?'wayland':null;
  if(!backend){process.stderr.write('ERTFLIX_NO_DISPLAY\n');resolve(78);return;}
  let attempts=0,child,finished=false,stopping=false;
  const finish=code=>{if(finished)return;finished=true;process.off('SIGINT',interrupt);process.off('SIGTERM',terminate);resolve(code);};
  const interrupt=()=>{stopping=true;if(child)child.kill('SIGINT');};
  const terminate=()=>{stopping=true;if(child)child.kill('SIGTERM');};
  process.on('SIGINT',interrupt);process.on('SIGTERM',terminate);
  function launch(){
   ++attempts;
   try{child=spawnProcess(executable,[root,`--ozone-platform=${backend}`,...launchArgs(args,childEnv).slice(1)],{env:childEnv,stdio:'inherit'});}
   catch{process.stderr.write('ERTFLIX_RUNTIME_START_FAILED\n');finish(1);return;}
   child.once('error',()=>{process.stderr.write('ERTFLIX_RUNTIME_START_FAILED\n');finish(1);});
   child.once('exit',(code,signal)=>{
    if(finished)return;
    if(signal){finish(1);return;}
    if(code===75&&attempts<2&&!stopping){launch();return;}
    if(code===75)process.stderr.write('ERTFLIX_COMPONENT_RESTART_LIMIT\n');
    finish(Number.isInteger(code)?code:1);
   });
  }
  launch();
 });
}
async function main(){
 let executable;
 try{executable=require('electron');}catch{process.stderr.write('ERTFLIX_ECS_RUNTIME_MISSING: Run npm ci and npm start to install the pinned playback runtime.\n');process.exitCode=78;return;}
 const checked=verifyRuntime(executable);
 if(!checked.ok){process.stderr.write(checked.code+': Run npm ci and npm start to install the pinned Linux x86_64 playback runtime.\n');process.exitCode=78;return;}
 process.exitCode=await runElectron({executable,args:process.argv.slice(2)});
}
module.exports={launchArgs,digest,verifyRuntime,runElectron};
if(require.main===module)main().catch(()=>{process.stderr.write('ERTFLIX_RUNTIME_START_FAILED\n');process.exitCode=1;});
