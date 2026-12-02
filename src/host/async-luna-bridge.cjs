'use strict';
// Preserve asynchronous service-callback timing on Linux. No Luna service,
// TV identity, hardware capability or DRM provider is claimed available.
function installAsyncUnsupportedLunaBridge() {
  if(typeof window.PalmServiceBridge==='function')return {installed:false,reason:'already-present'};
  const pending=new WeakMap();
  class LinuxUnsupportedServiceBridge {
    constructor(){this.onservicecallback=null;pending.set(this,null);}
    call(_uri,_parameters){
      this.cancel();
      const timer=setTimeout(()=>{
        pending.set(this,null);
        if(typeof this.onservicecallback==='function')this.onservicecallback(JSON.stringify({returnValue:false,errorCode:-1,errorText:'LINUX_SERVICE_UNSUPPORTED'}));
      },0);pending.set(this,timer);
    }
    cancel(){const timer=pending.get(this);if(timer!==null&&timer!==undefined)clearTimeout(timer);pending.set(this,null);}
  }
  Object.defineProperty(window,'PalmServiceBridge',{configurable:true,value:LinuxUnsupportedServiceBridge});
  return {installed:true,services:'unsupported'};
}
module.exports={installAsyncUnsupportedLunaBridge};
