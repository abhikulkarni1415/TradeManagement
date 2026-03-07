const { app, BrowserWindow, ipcMain } = require('electron')
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const isDevelopmentMode = !app.isPackaged
const DEFAULT_AUTH_USERNAME = 'admin'
const DEFAULT_AUTH_PASSWORD = 'admin123'
const DEFAULT_HASH_ITERATIONS = 120000

const EMPTY_TRADE_STATE = {
  companyDeals: [],
  jcbEntities: [],
  transportEntities: [],
}

let desktopPaths = null
let activeSession = {
  authenticated: false,
  username: '',
}

const getDesktopPaths = () => {
  if (!desktopPaths) {
    throw new Error('Desktop paths are not initialized yet.')
  }

  return desktopPaths
}

const createPasswordHash = (password, salt, iterations = DEFAULT_HASH_ITERATIONS) => {
  return crypto
    .pbkdf2Sync(password, salt, iterations, 64, 'sha512')
    .toString('hex')
}

const sanitizeTradeState = (value = {}) => {
  return {
    companyDeals: Array.isArray(value.companyDeals) ? value.companyDeals : [],
    jcbEntities: Array.isArray(value.jcbEntities) ? value.jcbEntities : [],
    transportEntities: Array.isArray(value.transportEntities) ? value.transportEntities : [],
  }
}

const readJsonFile = (filePath, fallbackValue) => {
  try {
    const fileContents = fs.readFileSync(filePath, 'utf8')
    return JSON.parse(fileContents)
  } catch {
    return fallbackValue
  }
}

const writeJsonFile = (filePath, value) => {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8')
}

const createAuthConfig = () => {
  const salt = crypto.randomBytes(16).toString('hex')
  const passwordHash = createPasswordHash(
    DEFAULT_AUTH_PASSWORD,
    salt,
    DEFAULT_HASH_ITERATIONS,
  )

  return {
    username: DEFAULT_AUTH_USERNAME,
    salt,
    passwordHash,
    iterations: DEFAULT_HASH_ITERATIONS,
    createdAt: new Date().toISOString(),
    note: 'Change default password after first successful login.',
  }
}

const initializeDesktopStructure = () => {
  const baseDir = path.join(
    app.getPath('documents'),
    'Twarita Enterprises',
    'TradeManagement',
  )

  const nextPaths = {
    baseDir,
    dataDir: path.join(baseDir, 'data'),
    configDir: path.join(baseDir, 'config'),
    logsDir: path.join(baseDir, 'logs'),
  }

  nextPaths.tradeDataFile = path.join(nextPaths.dataDir, 'trade-data.json')
  nextPaths.authFile = path.join(nextPaths.configDir, 'auth.json')

  fs.mkdirSync(nextPaths.baseDir, { recursive: true })
  fs.mkdirSync(nextPaths.dataDir, { recursive: true })
  fs.mkdirSync(nextPaths.configDir, { recursive: true })
  fs.mkdirSync(nextPaths.logsDir, { recursive: true })

  if (!fs.existsSync(nextPaths.tradeDataFile)) {
    writeJsonFile(nextPaths.tradeDataFile, EMPTY_TRADE_STATE)
  }

  if (!fs.existsSync(nextPaths.authFile)) {
    writeJsonFile(nextPaths.authFile, createAuthConfig())
  }

  desktopPaths = nextPaths
}

const getValidAuthConfig = () => {
  const { authFile } = getDesktopPaths()
  const authConfig = readJsonFile(authFile, null)

  if (!authConfig || typeof authConfig !== 'object') {
    return null
  }

  const username = String(authConfig.username ?? '').trim()
  const salt = String(authConfig.salt ?? '').trim()
  const passwordHash = String(authConfig.passwordHash ?? '').trim()
  const iterations = Number(authConfig.iterations)

  if (!username || !salt || !passwordHash || !Number.isFinite(iterations)) {
    return null
  }

  return {
    username,
    salt,
    passwordHash,
    iterations,
  }
}

const verifyCredentials = (username, password) => {
  const authConfig = getValidAuthConfig()
  if (!authConfig) {
    return {
      success: false,
      message: 'Authentication config is invalid. Please reset auth.json.',
    }
  }

  if (username !== authConfig.username) {
    return {
      success: false,
      message: 'Invalid username or password.',
    }
  }

  const actualHash = createPasswordHash(password, authConfig.salt, authConfig.iterations)
  if (actualHash !== authConfig.passwordHash) {
    return {
      success: false,
      message: 'Invalid username or password.',
    }
  }

  return {
    success: true,
    username,
  }
}

const ensureAuthenticatedSession = () => {
  if (!activeSession.authenticated) {
    throw new Error('Unauthorized. Please login first.')
  }
}

const createMainWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1380,
    height: 900,
    minWidth: 1080,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDevelopmentMode) {
    mainWindow.loadURL('http://localhost:5173')
    return
  }

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}

const registerIpcHandlers = () => {
  ipcMain.handle('desktop:getDataPaths', () => {
    return getDesktopPaths()
  })

  ipcMain.handle('desktop:readTradeState', () => {
    ensureAuthenticatedSession()

    const { tradeDataFile } = getDesktopPaths()
    const fileData = readJsonFile(tradeDataFile, EMPTY_TRADE_STATE)
    return sanitizeTradeState(fileData)
  })

  ipcMain.handle('desktop:writeTradeState', (_event, nextState) => {
    ensureAuthenticatedSession()

    const { tradeDataFile } = getDesktopPaths()
    const sanitizedState = sanitizeTradeState(nextState)

    writeJsonFile(tradeDataFile, sanitizedState)

    return {
      success: true,
    }
  })

  ipcMain.handle('desktop:login', (_event, payload) => {
    const username = String(payload?.username ?? '').trim()
    const password = String(payload?.password ?? '')

    if (!username || !password) {
      return {
        success: false,
        message: 'Username and password are required.',
      }
    }

    const result = verifyCredentials(username, password)
    if (!result.success) {
      activeSession = {
        authenticated: false,
        username: '',
      }

      return result
    }

    activeSession = {
      authenticated: true,
      username: result.username,
    }

    return {
      success: true,
      username: result.username,
    }
  })

  ipcMain.handle('desktop:logout', () => {
    activeSession = {
      authenticated: false,
      username: '',
    }

    return {
      success: true,
    }
  })

  ipcMain.handle('desktop:getSession', () => {
    return activeSession
  })
}

app.whenReady().then(() => {
  initializeDesktopStructure()
  registerIpcHandlers()
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
