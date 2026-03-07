const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktopAPI', {
  getDataPaths: () => ipcRenderer.invoke('desktop:getDataPaths'),
  readTradeState: () => ipcRenderer.invoke('desktop:readTradeState'),
  writeTradeState: (state) => ipcRenderer.invoke('desktop:writeTradeState', state),
  login: (credentials) => ipcRenderer.invoke('desktop:login', credentials),
  logout: () => ipcRenderer.invoke('desktop:logout'),
  getSession: () => ipcRenderer.invoke('desktop:getSession'),
})
