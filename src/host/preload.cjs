"use strict";
const {contextBridge}=require('electron');
const installBridge=/*__INSTALL_BRIDGE__*/null;
contextBridge.executeInMainWorld({func:installBridge});
const installInput=/*__INSTALL_INPUT__*/null;
const enabled=/*__ENABLED__*/false;
if(enabled){try{contextBridge.executeInMainWorld({func:installInput});}catch{/* The page keeps its own keyboard/mouse handling. */}}
