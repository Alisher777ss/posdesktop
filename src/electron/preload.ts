import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('nexora',{getAppInfo:()=>ipcRenderer.invoke('app:info'),listPrinters:()=>ipcRenderer.invoke('printers:list'),printReceipt:(html:string,deviceName?:string)=>ipcRenderer.invoke('receipt:print',{html,deviceName})});
