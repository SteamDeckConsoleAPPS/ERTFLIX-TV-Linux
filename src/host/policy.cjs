"use strict";
const config=require('./config.cjs');
function trustedResource(value){
  try{const u=new URL(value);return ['https:','wss:'].includes(u.protocol)&&!u.username&&!u.password&&!u.port&&config.resourceDomains.some(domain=>u.hostname===domain||u.hostname.endsWith('.'+domain));}catch{return false;}
}
function trustedNavigation(value){
  try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return false;
    return u.origin===new URL(config.entry).origin&&u.pathname.startsWith('/lg/');
  }catch{return false;}
}
function licenseResource(value,method){
  try{const u=new URL(value);return ['POST','OPTIONS'].includes(method)&&u.protocol==='https:'&&u.origin==='https://ertp8gz3.anycast.nagra.com'&&u.pathname==='/ERTP8GZ3/wvls/contentlicenseservice/v1/licenses'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash;}catch{return false;}
}
function clockResource(value,method){
  try{const u=new URL(value);return method==='GET'&&u.protocol==='https:'&&u.origin==='https://time.akamai.com'&&u.pathname==='/'&&!u.username&&!u.password&&!u.port;}catch{return false;}
}
function allowedSubresource(value,method='GET',type='other',delivery=null){
  if(trustedResource(value))return !(type==='media'&&new URL(value).hostname.endsWith('privacy-center.org'));
  if(typeof value!=='string')return false;
  if(value.startsWith('data:'))return true;
  if(value.startsWith('blob:'))return trustedResource(value.slice(5));
  if(licenseResource(value,method)||clockResource(value,method))return true;
  return Boolean(delivery&&delivery.allows(value,method,type));
}
function frontendUserAgent(actual){
  if(typeof actual!=='string'||!actual.length||/[\r\n\0]/.test(actual))throw new Error('USER_AGENT_INVALID');
  return config.compatibilityToken?actual+' '+config.compatibilityToken:actual;
}
function logicalViewport(width,height){
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<16||height<9)throw new Error('VIEWPORT_INVALID');
  const unit=Math.floor(Math.min(width/16,height/9));const w=unit*16,h=unit*9;
  return{bounds:{x:Math.floor((width-w)/2),y:Math.floor((height-h)/2),width:w,height:h},zoomFactor:unit/80};
}
function initialSize(width,height){return{width:Math.max(320,Math.min(1280,width-32)),height:Math.max(180,Math.min(720,height-48))};}
function captureDelay(args){const option=args.find(value=>value.startsWith('--capture-after-ms='));if(!option)return null;const n=Number(option.slice('--capture-after-ms='.length));if(!Number.isInteger(n)||n<1000||n>120000)throw new Error('CAPTURE_ARGUMENT_INVALID');return n;}
function buildPreload(template,installer,enabled,bridgeInstaller){if(typeof bridgeInstaller!=='function')throw new Error('BRIDGE_INSTALLER_REQUIRED');return template.replace('/*__INSTALL_INPUT__*/null','('+installer.toString()+')').replace('/*__ENABLED__*/false',enabled===true?'true':'false').replace('/*__INSTALL_BRIDGE__*/null','('+bridgeInstaller.toString()+')');}
module.exports={trustedResource,trustedNavigation,licenseResource,clockResource,allowedSubresource,frontendUserAgent,logicalViewport,initialSize,captureDelay,buildPreload};
