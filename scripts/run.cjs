"use strict";
const {spawn}=require('node:child_process');
const path=require('node:path');
function launchArgs(args,env){const fullscreen=env.SteamGamepadUI==='1'||!!env.GAMESCOPE_WAYLAND_DISPLAY;return [path.resolve(__dirname,'..'),...(fullscreen&&!args.includes('--fullscreen')?['--fullscreen']:[]),...args];}
function run(){let executable;try{executable=require('electron');}catch{process.stderr.write('ELECTRON_MISSING: Run npm ci first.\n');process.exitCode=1;return;}
 const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
 const child=spawn(executable,launchArgs(process.argv.slice(2),env),{cwd:path.resolve(__dirname,'..'),env,stdio:'inherit'});
 child.once('error',()=>{process.stderr.write('ELECTRON_START_FAILED\n');process.exitCode=1;});child.once('exit',(code,signal)=>{process.exitCode=signal?1:Number.isInteger(code)?code:1;});
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{if(child.exitCode===null&&!child.killed)child.kill(signal);});
}
module.exports={launchArgs};if(require.main===module)run();
