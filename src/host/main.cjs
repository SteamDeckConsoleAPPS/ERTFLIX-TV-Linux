"use strict";
const fs=require('node:fs'),path=require('node:path');
const config=require('./config.cjs'),policy=require('./policy.cjs'),storage=require('./storage.cjs');
const {installGamepadInput}=require('./gamepad-input.cjs');
const {createMediaPolicy}=require('./media-policy.cjs');
const {preparePlaybackRuntime}=require('./playback-runtime.cjs');
const runtime=require('../../scripts/runtime.json');
const {installAsyncUnsupportedLunaBridge}=require('./async-luna-bridge.cjs');
const REQUIRED=['async-luna-bridge.cjs','config.cjs','policy.cjs','storage.cjs','gamepad-input.cjs','preload.cjs','status.html','status.css','media-policy.cjs','playback-runtime.cjs'];
function check(){const files=REQUIRED.map(name=>({name,present:fs.existsSync(path.join(__dirname,name))}));return{schemaVersion:1,status:files.every(file=>file.present)?'ready':'failed',frontend:config.frontend,credentialBundled:false,previewScope:config.previewScope,mediaPlaybackEnabled:config.mediaPlaybackEnabled,checkScope:'source-files',runtimeRequired:runtime.version,runtimeValidated:false,logicalViewport:{width:1280,height:720},files};}
async function launch(){
 process.umask(0o077);
 const {app,BrowserWindow,WebContentsView,session,screen,components}=require('electron');
 app.enableSandbox();
 let window,remote,resizeTimer,opening=false;
 const directory=storage.privateDirectory(storage.configDirectory());
 app.setName(config.title);app.setPath('userData',storage.privateDirectory(path.join(directory,'chromium')));app.setPath('crashDumps',storage.privateDirectory(path.join(directory,'crash-dumps')));
 app.commandLine.appendSwitch('disable-logging');app.commandLine.appendSwitch('log-level','3');app.commandLine.appendSwitch('disable-crash-reporter');
 if(!app.requestSingleInstanceLock()){app.quit();return;}
 app.on('second-instance',()=>{if(window&&!window.isDestroyed()){window.show();window.focus();}});
 app.on('window-all-closed',()=>app.quit());
 const delay=policy.captureDelay(process.argv);
 await app.whenReady();
 if(process.versions.electron!==runtime.electronVersion||!components){process.stderr.write('ERTFLIX_ECS_RUNTIME_REQUIRED\n');app.exit(78);return;}
 const readiness=await preparePlaybackRuntime({components,configDir:app.getPath('userData'),runtimeVersion:process.versions.electron});
 if(readiness.status==='restart-required'){app.exit(75);return;}
 if(readiness.status!=='ready'){process.stderr.write(readiness.code+'\n');app.exit(78);return;}

 const preload=path.join(directory,'input-preload.cjs');storage.writePrivate(preload,policy.buildPreload(fs.readFileSync(path.join(__dirname,'preload.cjs'),'utf8'),installGamepadInput,!process.argv.includes('--native-input'),installAsyncUnsupportedLunaBridge));
 const remoteSession=session.fromPartition('persist:'+config.slug);
 const delivery=createMediaPolicy();
 remoteSession.webRequest.onBeforeRedirect({urls:['<all_urls>']},details=>{delivery.observeRedirect(details);});
 remoteSession.webRequest.onBeforeRequest({urls:['<all_urls>']},(details,callback)=>callback({cancel:!policy.allowedSubresource(details.url,details.method,details.resourceType,delivery)}));
 remoteSession.webRequest.onCompleted({urls:['<all_urls>']},details=>delivery.finishRequest(details));
 remoteSession.webRequest.onErrorOccurred({urls:['<all_urls>']},details=>delivery.finishRequest(details));
 const allowPermission=(name,origin)=>['fullscreen','mediaKeySystem'].includes(name)&&policy.trustedResource(origin);
 remoteSession.setPermissionCheckHandler((_contents,name,origin)=>allowPermission(name,origin));remoteSession.setPermissionRequestHandler((contents,name,callback)=>callback(allowPermission(name,contents.getURL())));
 remoteSession.on('will-download',event=>event.preventDefault());
 const work=screen.getPrimaryDisplay().workAreaSize;
 window=new BrowserWindow({...policy.initialSize(work.width,work.height),useContentSize:true,minWidth:320,minHeight:180,title:config.title,fullscreen:process.argv.includes('--fullscreen')||process.env.SteamGamepadUI==='1'||!!process.env.GAMESCOPE_WAYLAND_DISPLAY,backgroundColor:'#000000',autoHideMenuBar:true,webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,webviewTag:false,devTools:false}});
 window.setMenu(null);window.webContents.setWindowOpenHandler(()=>({action:'deny'}));window.webContents.on('will-navigate',event=>event.preventDefault());window.webContents.on('will-attach-webview',event=>event.preventDefault());
 function layout(){if(!remote||remote.webContents.isDestroyed()||window.isDestroyed())return;const [width,height]=window.getContentSize(),v=policy.logicalViewport(width,height);remote.setBounds(v.bounds);remote.webContents.setZoomFactor(v.zoomFactor);}
 function resized(){layout();clearTimeout(resizeTimer);resizeTimer=setTimeout(layout,180);}
 function status(code){if(window.isDestroyed())return;const accepted=['CONNECTING','LOAD_FAILED','RENDERER_GONE'].includes(code)?code:'LOAD_FAILED';window.webContents.executeJavaScript(`document.getElementById('status').textContent=${JSON.stringify(accepted)}`).catch(()=>{});}
 function detach(){if(!remote)return;const previous=remote;remote=null;window.contentView.removeChildView(previous);if(!previous.webContents.isDestroyed())previous.webContents.close();}
 function shortcut(event,input){if(input.type!=='keyDown')return;if(input.key==='F11'){event.preventDefault();window.setFullScreen(!window.isFullScreen());}if(input.key==='F5'){event.preventDefault();void open();}if((input.control||input.meta)&&['+','-','=','0'].includes(input.key)){event.preventDefault();layout();}}
 window.webContents.on('before-input-event',shortcut);for(const name of ['resize','enter-full-screen','leave-full-screen'])window.on(name,resized);window.on('closed',()=>{clearTimeout(resizeTimer);if(remote&&!remote.webContents.isDestroyed())remote.webContents.close();remote=null;});
 async function open(){
  if(opening||window.isDestroyed())return;opening=true;detach();status('CONNECTING');
  const view=new WebContentsView({webPreferences:{preload,session:remoteSession,contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true,allowRunningInsecureContent:false,webviewTag:false,devTools:false,autoplayPolicy:'user-gesture-required',navigateOnDragDrop:false,safeDialogs:true}});
  remote=view;window.contentView.addChildView(view);layout();const wc=view.webContents;
  wc.setAudioMuted(false);wc.setUserAgent(policy.frontendUserAgent(wc.getUserAgent()));wc.setWindowOpenHandler(()=>({action:'deny'}));wc.on('will-attach-webview',event=>event.preventDefault());
  for(const name of ['will-navigate','will-redirect'])wc.on(name,(event,url)=>{if(!policy.trustedNavigation(url))event.preventDefault();});
  wc.on('console-message',event=>event.preventDefault());wc.on('before-input-event',shortcut);wc.on('did-finish-load',resized);wc.on('zoom-changed',layout);wc.on('render-process-gone',()=>{if(remote===view){detach();status('RENDERER_GONE');}});
  try{await wc.loadURL(config.entry);if(remote===view&&!wc.isDestroyed()){wc.setVisualZoomLevelLimits(1,1).catch(()=>{});resized();wc.focus();}}catch{if(remote===view){detach();status('LOAD_FAILED');}}finally{opening=false;}
 }
 await window.loadFile(path.join(__dirname,'status.html'));await open();
 if(delay!==null)setTimeout(async()=>{if(window.isDestroyed())return;try{const wc=remote&&!remote.webContents.isDestroyed()?remote.webContents:window.webContents;storage.writePrivate(path.join(directory,'visual-proof.png'),(await wc.capturePage()).toPNG());}catch{}},delay).unref();
}
module.exports={check};
const electronEntry=process.type==='browser'&&typeof process.versions.electron==='string';
if(require.main===module||electronEntry){if(process.argv.includes('--check')){const result=check();process.stdout.write(JSON.stringify(result)+'\n');if(electronEntry)require('electron').app.exit(result.status==='ready'?0:1);else process.exitCode=result.status==='ready'?0:1;}else if(electronEntry)launch().catch(()=>{process.stderr.write('TV_HOST_START_FAILED\n');require('electron').app.exit(1);});}
