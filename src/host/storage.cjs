"use strict";
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
function configDirectory(env=process.env,home=os.homedir()){const root=env.XDG_CONFIG_HOME||path.join(home,'.config');if(!path.isAbsolute(root))throw new Error('CONFIG_PATH_INVALID');return path.join(root,require('./config.cjs').slug);}
function privateDirectory(directory){if(!path.isAbsolute(directory))throw new Error('CONFIG_PATH_INVALID');fs.mkdirSync(directory,{recursive:true,mode:0o700});const st=fs.lstatSync(directory);if(!st.isDirectory()||st.isSymbolicLink()||typeof process.getuid==='function'&&st.uid!==process.getuid())throw new Error('CONFIG_PATH_INVALID');fs.chmodSync(directory,0o700);return directory;}
function writePrivate(file,data){const temporary=file+'.tmp-'+crypto.randomBytes(8).toString('hex');const fd=fs.openSync(temporary,fs.constants.O_WRONLY|fs.constants.O_CREAT|fs.constants.O_EXCL,0o600);try{fs.writeFileSync(fd,data);}finally{fs.closeSync(fd);}try{fs.renameSync(temporary,file);fs.chmodSync(file,0o600);}catch(error){fs.rmSync(temporary,{force:true});throw error;}}
module.exports={configDirectory,privateDirectory,writePrivate};
