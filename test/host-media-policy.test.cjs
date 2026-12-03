'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createMediaPolicy}=require('../src/host/media-policy.cjs');
const canonical='https://mediaserve.ert.gr';
const redirect=(id,source,target,extra={})=>({id,url:source,redirectURL:target,statusCode:302,method:'GET',resourceType:'xmlhttprequest',...extra});
test('canonical and anchored ERT numbered pool work for HTTPS media reads only',()=>{
 const p=createMediaPolicy();
 for(const origin of [canonical,'https://new-mediaserve.siliconweb.com','https://ert-ucdn.broadpeak-aas.com','https://ert-vod1.siliconweb.com','https://ert-vod1-new.siliconweb.com','https://ert-vod3-new.siliconweb.com','https://ert-vod4-new.siliconweb.com','https://ert-vod123-new.siliconweb.com']){
  for(const method of ['GET','HEAD','OPTIONS'])for(const type of ['media','xhr','xmlhttprequest'])assert.equal(p.allows(origin+'/playlist.mpd?signed=PRIVATE',method,type),true,`${origin} ${method} ${type}`);
 }
 assert.equal(p.allows(canonical+':443/video','GET','media'),true);
});
test('foreign lookalikes, scheme/userinfo/port changes and non-media actions never qualify directly',()=>{
 const p=createMediaPolicy();
 for(const u of ['https://siliconweb.com/a','https://other.siliconweb.com/a','https://ert-vod0-new.siliconweb.com/a','https://ert-vod01-new.siliconweb.com/a','https://ert-vod3-new.siliconweb.com.attacker.net/a','https://ert-vod3-new-siliconweb.com/a','https://ert-vod3-new.siliconweb.com./a','http://ert-vod3-new.siliconweb.com/a','https://user@ert-vod3-new.siliconweb.com/a','https://ert-vod3-new.siliconweb.com:444/a'])assert.equal(p.allows(u,'GET','media'),false,u);
 for(const type of ['script','mainFrame','subFrame','stylesheet','image','other','webSocket'])assert.equal(p.allows(canonical+'/a','GET',type),false,type);
 for(const method of ['POST','PUT','DELETE','get',undefined])assert.equal(p.allows(canonical+'/a',method,'media'),false,String(method));
});
test('approved 30x redirect metadata learns only origin; direct unknown and untrusted redirects remain denied',()=>{
 const p=createMediaPolicy(),target='https://cdn.streamingvendor.net/title/manifest.mpd?token=PRIVATE#SECRET';
 assert.equal(p.allows(target,'GET','media'),false);
 assert.equal(p.observeRedirect(redirect(1,'https://unknown.example.net/title',target)),null);
 const result=p.observeRedirect(redirect(2,canonical+'/manifest.mpd?source=PRIVATE',target));
 assert.deepEqual(result,{code:'MEDIA_REDIRECT_LEARNED',origin:'https://cdn.streamingvendor.net'});
 assert.equal(JSON.stringify(result).includes('PRIVATE'),false);
 assert.equal(JSON.stringify(result).includes('title'),false);
 assert.equal(p.allows(target,'GET','media'),true);
 assert.equal(p.allows('https://cdn.streamingvendor.net/a.js','GET','script'),false);
 assert.equal(p.allows(target,'POST','media'),false);
 assert.deepEqual(p.observeRedirect(redirect(2,target,canonical+'/other')),{code:'MEDIA_REDIRECT_KNOWN',origin:canonical});
});
test('redirect observation rejects unsupported status/method/type, missing ID and hostile getters',()=>{
 const p=createMediaPolicy(),to='https://cdn.streamingvendor.net/a';
 for(const statusCode of [200,300,304,305,306,400,'302'])assert.equal(p.observeRedirect(redirect(1,canonical+'/a',to,{statusCode})),null);
 for(const method of ['POST','DELETE','get'])assert.equal(p.observeRedirect(redirect(1,canonical+'/a',to,{method})),null);
 for(const resourceType of ['script','mainFrame','subFrame','other'])assert.equal(p.observeRedirect(redirect(1,canonical+'/a',to,{resourceType})),null);
 for(const id of [undefined,null,-1,1.5,NaN,'1'])assert.equal(p.observeRedirect(redirect(id,canonical+'/a',to)),null);
 assert.equal(p.observeRedirect({get statusCode(){throw new Error('PRIVATE');}}),null);
 assert.equal(p.allows(to,'GET','media'),false);
});
test('redirect targets cannot downgrade, use credentials/nondefault ports, IPs or reserved/private DNS names',()=>{
 const p=createMediaPolicy();
 for(const target of ['http://cdn.streamingvendor.net/a','https://user:pass@cdn.streamingvendor.net/a','https://cdn.streamingvendor.net:8443/a','https://127.0.0.1/a','https://2130706433/a','https://0x7f000001/a','https://[::1]/a','https://10.0.0.1/a','https://192.168.10.150/a','https://localhost/a','https://tv.local/a','https://api.internal/a','https://test.invalid/a','https://router.home.arpa/a','https://app.test/a','https://app.example/a','https://singlelabel/a','https://cdn.streamingvendor.net./a'])assert.equal(p.observeRedirect(redirect(1,canonical+'/a',target)),null,target);
});
test('chains authorize at most eight redirect hops even when bouncing through canonical origins',()=>{
 const p=createMediaPolicy();let from=canonical+'/start';
 for(let hop=1;hop<=8;hop++){
  const to=hop%2?'https://hop'+hop+'.streamingvendor.net/a':canonical+'/a?hop='+hop;
  assert.ok(p.observeRedirect(redirect(33,from,to)),`hop${hop}`);from=to;
 }
 assert.equal(p.observeRedirect(redirect(33,from,'https://ninth.streamingvendor.net/a')),null);
 assert.equal(p.allows('https://ninth.streamingvendor.net/a','GET','media'),false);
 p.finishRequest({id:33});
 assert.deepEqual(p.observeRedirect(redirect(33,canonical+'/new','https://next.streamingvendor.net/a')),{code:'MEDIA_REDIRECT_LEARNED',origin:'https://next.streamingvendor.net'});
});
test('a redirect target learned by an earlier hop can authorize its immediate next target',()=>{
 const p=createMediaPolicy();
 assert.ok(p.observeRedirect(redirect(4,canonical+'/a','https://first.streamingvendor.net/a')));
 assert.ok(p.observeRedirect(redirect(4,'https://first.streamingvendor.net/a','https://second.streamingvendor.net/a')));
 assert.equal(p.allows('https://second.streamingvendor.net/a','HEAD','xhr'),true);
});
test('32-origin LRU evicts unused origins, refreshes actual reads and isolates policy sessions',()=>{
 const p=createMediaPolicy(),other=createMediaPolicy();
 for(let i=0;i<32;i++){assert.ok(p.observeRedirect(redirect(i,canonical+'/a',`https://cdn${i}.streamingvendor.net/a`)));p.finishRequest({id:i});}
 assert.equal(p.allows('https://cdn0.streamingvendor.net/a','GET','media'),true);
 assert.ok(p.observeRedirect(redirect(100,canonical+'/a','https://cdn32.streamingvendor.net/a')));
 assert.equal(p.allows('https://cdn1.streamingvendor.net/a','GET','media'),false);
 assert.equal(p.allows('https://cdn0.streamingvendor.net/a','GET','media'),true);
 assert.equal(p.allows('https://cdn32.streamingvendor.net/a','GET','media'),true);
 assert.equal(other.allows('https://cdn0.streamingvendor.net/a','GET','media'),false);
});
test('request tracking is bounded and fails closed until native completion releases a slot',()=>{
 const p=createMediaPolicy();
 for(let i=0;i<256;i++)assert.ok(p.observeRedirect(redirect(i,canonical+'/a',canonical+'/b')));
 assert.equal(p.observeRedirect(redirect(256,canonical+'/a','https://overflow.streamingvendor.net/a')),null);
 assert.equal(p.allows('https://overflow.streamingvendor.net/a','GET','media'),false);
 p.finishRequest({id:0});
 assert.ok(p.observeRedirect(redirect(256,canonical+'/a','https://overflow.streamingvendor.net/a')));
});
