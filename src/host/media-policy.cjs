'use strict';
const {isIP}=require('node:net');
const CANONICAL=new Set([
  'https://mediaserve.ert.gr',
  'https://new-mediaserve.siliconweb.com',
  'https://ert-ucdn.broadpeak-aas.com',
]);
// Observed ERT numbered delivery family; further numbers are transport policy,
// not a claim that every member/title has been playback-tested.
const POOL=/^ert-vod[1-9][0-9]*(?:-new)?\.siliconweb\.com$/;
const METHODS=new Set(['GET','HEAD','OPTIONS']);
const TYPES=new Set(['media','xhr','xmlhttprequest']);
const REDIRECT_STATUS=new Set([301,302,303,307,308]);
const RESERVED_TLD=new Set(['localhost','local','localdomain','internal','intranet','invalid','test','example','onion','home','lan','corp','private','localnet','arpa']);
const MAX_LEARNED_ORIGINS=32,MAX_REDIRECT_HOPS=8,MAX_TRACKED_REQUESTS=256;
function parse(value){
  if(typeof value!=='string'||value.length>65536)return null;
  try{
    const u=new URL(value);
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    return u;
  }catch{return null;}
}
function publicDnsName(host){
  // Synchronous lexical scope only. Native DNS resolution and TLS verification
  // remain authoritative; this module never replaces their security checks.
  if(typeof host!=='string'||host.length>253||isIP(host)||host.endsWith('.'))return false;
  const labels=host.split('.');
  if(labels.length<2||labels.some(x=>!x.length||x.length>63||!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(x)))return false;
  const tld=labels.at(-1).toLowerCase();
  return /^[a-z]{2,63}$/.test(tld)&&!RESERVED_TLD.has(tld);
}
function requestId(details){
  const id=details?.id;
  return Number.isSafeInteger(id)&&id>=0?id:null;
}
function createMediaPolicy(){
  // All learned state belongs to this isolated host session, never to disk or
  // another policy instance. Maps contain origins and numeric request IDs only.
  const learned=new Map(),chains=new Map();
  function touch(origin){if(learned.has(origin)){learned.delete(origin);learned.set(origin,true);}}
  function known(u){return CANONICAL.has(u.origin)||POOL.test(u.hostname)||learned.has(u.origin);}
  function allows(url,method,type){
    if(!METHODS.has(method)||!TYPES.has(type))return false;
    const u=parse(url);if(!u||!known(u))return false;
    touch(u.origin);return true;
  }
  function observeRedirect(details){
    try{
      if(!details||typeof details!=='object'||Array.isArray(details)||!REDIRECT_STATUS.has(details.statusCode)||!METHODS.has(details.method)||!TYPES.has(details.resourceType))return null;
      const source=parse(details.url),target=parse(details.redirectURL),id=requestId(details);
      if(!source||!target||id===null||!known(source)||!publicDnsName(target.hostname))return null;
      const hops=(chains.get(id)||0)+1;
      if(hops>MAX_REDIRECT_HOPS||(!chains.has(id)&&chains.size>=MAX_TRACKED_REQUESTS))return null;
      chains.set(id,hops);touch(source.origin);
      if(known(target)){touch(target.origin);return{code:'MEDIA_REDIRECT_KNOWN',origin:target.origin};}
      learned.set(target.origin,true);
      while(learned.size>MAX_LEARNED_ORIGINS)learned.delete(learned.keys().next().value);
      return{code:'MEDIA_REDIRECT_LEARNED',origin:target.origin};
    }catch{return null;}
  }
  // Call for native onCompleted/onErrorOccurred so bounded hop bookkeeping is
  // released. On overflow new learning fails closed, never evicting an active
  // request's hop count and accidentally granting another eight hops.
  function finishRequest(details){try{const id=requestId(details);if(id!==null)chains.delete(id);}catch{}}
  return Object.freeze({allows,observeRedirect,finishRequest});
}
module.exports={createMediaPolicy};
