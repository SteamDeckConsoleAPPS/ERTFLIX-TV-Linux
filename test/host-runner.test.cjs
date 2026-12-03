'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {EventEmitter}=require('node:events');
const {runElectron,verifyRuntime,digest}=require('../scripts/run.cjs');
function fakeSpawn(exits,calls){return(executable,args,options)=>{calls.push({executable,args,options});const child=new EventEmitter();child.kill=()=>true;queueMicrotask(()=>child.emit('exit',exits.shift(),null));return child;};}
test('source launch preserves arguments, enables Steam fullscreen and restarts registration only once',async()=>{
 const calls=[],before=process.listenerCount('SIGTERM');const status=await runElectron({executable:'/fixture/ecs',root:'/fixture/app',args:['--native-input','two words'],env:{DISPLAY:':1',SteamGamepadUI:'1',ELECTRON_RUN_AS_NODE:'1'},spawnProcess:fakeSpawn([75,0],calls)});
 assert.equal(status,0);assert.equal(calls.length,2);assert.deepEqual(calls[0].args,['/fixture/app','--ozone-platform=x11','--fullscreen','--native-input','two words']);
 assert.equal(calls[0].options.env.ELECTRON_RUN_AS_NODE,undefined);assert.equal(calls[0].options.env.ERTFLIX_LAUNCHER_RESTART,'1');assert.equal(process.listenerCount('SIGTERM'),before);
});
test('persistent registration restart requests terminate without a loop',async()=>{const calls=[];assert.equal(await runElectron({executable:'/fixture/ecs',env:{DISPLAY:':1'},spawnProcess:fakeSpawn([75,75],calls)}),75);assert.equal(calls.length,2);});
test('ordinary runtime errors propagate without a sandbox fallback',async()=>{const calls=[];assert.equal(await runElectron({executable:'/fixture/ecs',env:{WAYLAND_DISPLAY:'wayland-0',XDG_RUNTIME_DIR:'/fixture/run'},spawnProcess:fakeSpawn([42],calls)}),42);assert.equal(calls.length,1);assert.ok(calls[0].args.includes('--ozone-platform=wayland'));assert.ok(calls[0].args.every(arg=>arg!=='--no-sandbox'));});
test('runtime verification detects a wrong distribution, modified decoder and unsupported architecture',t=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'ertflix-runtime-fixture-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 const executable=path.join(directory,'electron'),decoder=path.join(directory,'libffmpeg.so');fs.writeFileSync(executable,'synthetic-executable');fs.writeFileSync(decoder,'synthetic-decoder');fs.writeFileSync(path.join(directory,'version'),'44.10.1+wvcus');
 const spec={platform:'linux',arch:'x64',version:'44.10.1+wvcus',executableSha256:digest(executable),ffmpegSha256:digest(decoder)};
 assert.equal(verifyRuntime(executable,{spec,platform:'linux',arch:'x64'}).ok,true);
 assert.equal(verifyRuntime(executable,{spec,platform:'linux',arch:'arm64'}).code,'ERTFLIX_RUNTIME_PLATFORM_UNSUPPORTED');
 fs.writeFileSync(decoder,'modified');assert.equal(verifyRuntime(executable,{spec,platform:'linux',arch:'x64'}).ok,false);
 fs.writeFileSync(decoder,'synthetic-decoder');fs.writeFileSync(path.join(directory,'version'),'44.10.1');assert.equal(verifyRuntime(executable,{spec,platform:'linux',arch:'x64'}).ok,false);
});
