import { app, BrowserWindow, ipcMain, session } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
function cloudUrl(){try{const file=path.join(process.resourcesPath,'cloud-config.json');if(fs.existsSync(file)){const config=JSON.parse(fs.readFileSync(file,'utf8'));if(config.posUrl)return String(config.posUrl)}}catch{}return process.env.NEXORA_CLOUD_URL||'';}
function createWindow(){const win=new BrowserWindow({width:1480,height:960,minWidth:1180,minHeight:760,backgroundColor:'#e9edf2',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}}); if(process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL); else if(cloudUrl()) win.loadURL(cloudUrl()); else win.loadFile(path.join(__dirname,'../dist/index.html'));}
ipcMain.handle('app:info',()=>({name:'NEXORA POS',version:app.getVersion(),platform:process.platform}));
ipcMain.handle('printers:list',async(event)=>{const printers=await event.sender.getPrintersAsync();return printers.map(p=>({name:p.name,displayName:p.displayName,status:(p as any).status,isDefault:(p as any).isDefault}));});
ipcMain.handle('receipt:print',async(event,args:{html:string;deviceName?:string})=>{const win=new BrowserWindow({show:false,width:360,height:700,webPreferences:{sandbox:true}});await win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(args.html));return new Promise((resolve)=>win.webContents.print({silent:true,deviceName:args.deviceName||'',printBackground:true},(success,failureReason)=>{win.close();resolve({success,failureReason})}))});
app.whenReady().then(()=>{session.defaultSession.setPermissionRequestHandler((_webContents,permission,callback)=>callback(permission==='media'));createWindow();app.on('activate',()=>BrowserWindow.getAllWindows().length===0&&createWindow());});
app.on('window-all-closed',()=>{if(process.platform!=='darwin') app.quit();});
