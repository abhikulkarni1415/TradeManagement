const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktopAPI', {
  getDataPaths: () => ipcRenderer.invoke('desktop:getDataPaths'),
  readTradeState: () => ipcRenderer.invoke('desktop:readTradeState'),
  writeTradeState: (state) => ipcRenderer.invoke('desktop:writeTradeState', state),
  exportToDrive: (payload) => ipcRenderer.invoke('desktop:exportToDrive', payload),
  login: (credentials) => ipcRenderer.invoke('desktop:login', credentials),
  logout: () => ipcRenderer.invoke('desktop:logout'),
  getSession: () => ipcRenderer.invoke('desktop:getSession'),
})
