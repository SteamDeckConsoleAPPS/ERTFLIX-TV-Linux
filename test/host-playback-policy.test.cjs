'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const policy=require('../src/host/policy.cjs'),{createMediaPolicy}=require('../src/host/media-policy.cjs');
test('media pool requests pass without per-title configuration and never broaden navigation',()=>{
 const delivery=createMediaPolicy();
 for(const name of ['ert-vod1','ert-vod3-new','ert-vod42-new']){const url=`https://${name}.siliconweb.com/bpk-vod/title/index.mpd`;assert.equal(policy.allowedSubresource(url,'GET','xhr',delivery),true);assert.equal(policy.allowedSubresource(url,'GET','script',delivery),false);assert.equal(policy.trustedNavigation(url),false);}
 assert.equal(policy.allowedSubresource('https://ert-vod42-new.siliconweb.com.attacker.invalid/a','GET','xhr',delivery),false);
});
test('only the source-defined license endpoint and read-only clock endpoint qualify',()=>{
 const base='https://ertp8gz3.anycast.nagra.com/ERTP8GZ3/wvls/contentlicenseservice/v1/licenses';
 assert.equal(policy.allowedSubresource(base,'POST','xhr'),true);assert.equal(policy.allowedSubresource(base,'OPTIONS','xhr'),true);
 for(const url of [base+'?token=synthetic',base+'/extra',base.replace('ERTP8GZ3','OTHER'),base.replace('https:','http:')])assert.equal(policy.allowedSubresource(url,'POST','xhr'),false);
 assert.equal(policy.allowedSubresource(base,'DELETE','xhr'),false);
 assert.equal(policy.allowedSubresource('https://time.akamai.com/?iso&ms','GET','xhr'),true);assert.equal(policy.allowedSubresource('https://time.akamai.com/other','GET','xhr'),false);assert.equal(policy.allowedSubresource('https://time.akamai.com/','POST','xhr'),false);
});
