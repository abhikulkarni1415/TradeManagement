const { app, BrowserWindow, ipcMain, shell } = require('electron')
const crypto = require('crypto')
const fs = require('fs')
const http = require('http')
const path = require('path')

const isDevelopmentMode = !app.isPackaged
const LEGACY_AUTH_USERNAME = 'admin'
const LEGACY_AUTH_PASSWORD = 'admin123'
const DEFAULT_AUTH_USERNAME = 'twaritaenterprises81@gmail.com'
const DEFAULT_AUTH_PASSWORD = 'Twarita$5609'
const DEFAULT_HASH_ITERATIONS = 120000
const DRIVE_FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder'
const EXCEL_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const DEFAULT_GOOGLE_DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
const GOOGLE_DRIVE_AUTH_TIMEOUT_MS = 180000
const GOOGLE_DRIVE_CALLBACK_PATH = '/oauth2callback'
const DRIVE_CONFIG_FILE = path.join(__dirname, 'drive-config.json')

const EMPTY_TRADE_STATE = {
  companyDeals: [],
  customerDeals: [],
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
    customerDeals: Array.isArray(value.customerDeals) ? value.customerDeals : [],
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

const toBase64Url = (value) => {
  return value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

const createOAuthVerifier = () => {
  return toBase64Url(crypto.randomBytes(64).toString('base64'))
}

const createOAuthState = () => {
  return toBase64Url(crypto.randomBytes(32).toString('base64'))
}

const createPkceChallenge = (verifier) => {
  return toBase64Url(crypto.createHash('sha256').update(verifier).digest('base64'))
}

const getDriveConfig = () => {
  const driveConfig = readJsonFile(DRIVE_CONFIG_FILE, {})
  const googleClientId = String(driveConfig.googleClientId ?? '').trim()
  const googleClientSecret = String(driveConfig.googleClientSecret ?? '').trim()
  const googleDriveScope = String(driveConfig.googleDriveScope ?? '').trim()
    || DEFAULT_GOOGLE_DRIVE_SCOPE

  if (!googleClientId) {
    throw new Error('Google Drive client ID is missing. Update electron/drive-config.json.')
  }

  return {
    googleClientId,
    googleClientSecret,
    googleDriveScope,
  }
}

const closeServer = (server) => {
  return new Promise((resolve) => {
    try {
      server.close(() => resolve())
    } catch {
      resolve()
    }
  })
}

const sendOAuthResultPage = (response, { title, message, isError = false }) => {
  const accentColor = isError ? '#9f1239' : '#0f4c81'
  const statusCode = isError ? 400 : 200

  response.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=UTF-8',
  })

  response.end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        font-family: Segoe UI, Arial, sans-serif;
        background: linear-gradient(160deg, #e9f6fb 0%, #f7fbfd 100%);
        color: #12324a;
      }
      .card {
        width: min(92vw, 420px);
        padding: 28px;
        border-radius: 18px;
        background: white;
        box-shadow: 0 18px 48px rgba(15, 76, 129, 0.12);
      }
      h1 {
        margin: 0 0 12px;
        font-size: 20px;
        color: ${accentColor};
      }
      p {
        margin: 0;
        line-height: 1.6;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${title}</h1>
      <p>${message}</p>
    </div>
  </body>
</html>`)
}

const getDriveErrorMessage = async (response) => {
  try {
    const payload = await response.json()
    return payload?.error_description
      || payload?.error?.message
      || `Google Drive request failed (${response.status}).`
  } catch {
    return `Google Drive request failed (${response.status}).`
  }
}

const exchangeAuthorizationCodeForDriveToken = async ({
  clientId,
  clientSecret,
  code,
  codeVerifier,
  redirectUri,
}) => {
  const tokenParams = new URLSearchParams({
    client_id: clientId,
    code,
    code_verifier: codeVerifier,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  })

  if (clientSecret) {
    tokenParams.append('client_secret', clientSecret)
  }

  const response = await globalThis.fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: tokenParams,
  })

  if (!response.ok) {
    const errorMessage = await getDriveErrorMessage(response)
    if (/client_secret/i.test(errorMessage)) {
      throw new Error('Google OAuth client_secret is required. Add it to electron/drive-config.json as googleClientSecret.')
    }

    throw new Error(errorMessage)
  }

  const tokenPayload = await response.json()
  if (!tokenPayload.access_token) {
    throw new Error('Google Drive token response did not include an access token.')
  }

  return tokenPayload.access_token
}

const requestDesktopDriveAccessToken = async () => {
  const { googleClientId, googleClientSecret, googleDriveScope } = getDriveConfig()

  const authorizationResult = await new Promise((resolve, reject) => {
    let timeoutId = null
    let redirectUri = ''
    let stateToken = ''
    let codeVerifier = ''
    let settled = false

    const finalize = (handler) => {
      if (settled) return
      settled = true

      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      closeServer(server).finally(handler)
    }

    const server = http.createServer((request, response) => {
      const requestUrl = new URL(request.url, 'http://127.0.0.1')

      if (requestUrl.pathname !== GOOGLE_DRIVE_CALLBACK_PATH) {
        sendOAuthResultPage(response, {
          title: 'Twarita Enterprises',
          message: 'This browser tab is only used to complete Google Drive sign-in.',
          isError: true,
        })
        return
      }

      const returnedState = requestUrl.searchParams.get('state')
      const returnedCode = requestUrl.searchParams.get('code')
      const returnedError = requestUrl.searchParams.get('error')
      const returnedErrorDescription = requestUrl.searchParams.get('error_description')

      if (returnedError) {
        sendOAuthResultPage(response, {
          title: 'Google Drive Sign-In Failed',
          message: returnedErrorDescription || returnedError,
          isError: true,
        })

        finalize(() => {
          reject(new Error(returnedErrorDescription || returnedError))
        })
        return
      }

      if (returnedState !== stateToken) {
        sendOAuthResultPage(response, {
          title: 'Google Drive Sign-In Failed',
          message: 'State verification failed. Please retry the export.',
          isError: true,
        })

        finalize(() => {
          reject(new Error('Google Drive authorization state mismatch. Please try again.'))
        })
        return
      }

      if (!returnedCode) {
        sendOAuthResultPage(response, {
          title: 'Google Drive Sign-In Failed',
          message: 'No authorization code was returned by Google.',
          isError: true,
        })

        finalize(() => {
          reject(new Error('Google Drive authorization did not return a code.'))
        })
        return
      }

      sendOAuthResultPage(response, {
        title: 'Google Drive Connected',
        message: 'Authorization completed. You can close this browser window and return to Twarita Enterprises.',
      })

      finalize(() => {
        resolve({
          code: returnedCode,
          codeVerifier,
          redirectUri,
        })
      })
    })

    server.on('error', (error) => {
      finalize(() => {
        reject(new Error(`Unable to start Google Drive authorization server: ${error.message}`))
      })
    })

    server.listen(0, '127.0.0.1', async () => {
      const address = server.address()

      if (!address || typeof address === 'string') {
        finalize(() => {
          reject(new Error('Unable to determine Google Drive callback port.'))
        })
        return
      }

      redirectUri = `http://127.0.0.1:${address.port}${GOOGLE_DRIVE_CALLBACK_PATH}`
      stateToken = createOAuthState()
      codeVerifier = createOAuthVerifier()
      const codeChallenge = createPkceChallenge(codeVerifier)

      const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
      authorizationUrl.search = new URLSearchParams({
        client_id: googleClientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: googleDriveScope,
        access_type: 'offline',
        prompt: 'consent',
        state: stateToken,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
      }).toString()

      timeoutId = setTimeout(() => {
        finalize(() => {
          reject(new Error('Timed out while waiting for Google Drive authorization.'))
        })
      }, GOOGLE_DRIVE_AUTH_TIMEOUT_MS)

      try {
        await shell.openExternal(authorizationUrl.toString())
      } catch (error) {
        finalize(() => {
          reject(new Error(`Unable to open browser for Google Drive sign-in: ${error.message}`))
        })
      }
    })
  })

  return exchangeAuthorizationCodeForDriveToken({
    clientId: googleClientId,
    clientSecret: googleClientSecret,
    code: authorizationResult.code,
    codeVerifier: authorizationResult.codeVerifier,
    redirectUri: authorizationResult.redirectUri,
  })
}

const createDriveFolder = async (folderName, accessToken) => {
  const response = await globalThis.fetch('https://www.googleapis.com/drive/v3/files?fields=id,name', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: DRIVE_FOLDER_MIME_TYPE,
    }),
  })

  if (!response.ok) {
    throw new Error(await getDriveErrorMessage(response))
  }

  return response.json()
}

const uploadExcelFileToDrive = async ({ folderId, fileName, fileBytes, accessToken }) => {
  const boundary = `trade-management-${Date.now()}-${Math.random().toString(16).slice(2)}`
  const metadata = {
    name: fileName,
    parents: [folderId],
  }

  const multipartBody = new Blob([
    `--${boundary}\r\n`,
    'Content-Type: application/json; charset=UTF-8\r\n\r\n',
    JSON.stringify(metadata),
    '\r\n',
    `--${boundary}\r\n`,
    `Content-Type: ${EXCEL_MIME_TYPE}\r\n\r\n`,
    new Blob([Buffer.from(fileBytes)], { type: EXCEL_MIME_TYPE }),
    `\r\n--${boundary}--`,
  ], {
    type: `multipart/related; boundary=${boundary}`,
  })

  const response = await globalThis.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  })

  if (!response.ok) {
    throw new Error(await getDriveErrorMessage(response))
  }

  return response.json()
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

const migrateLegacyAuthConfigIfNeeded = (authFilePath) => {
  const existingConfig = readJsonFile(authFilePath, null)

  if (!existingConfig || typeof existingConfig !== 'object') {
    return
  }

  const username = String(existingConfig.username ?? '').trim()
  const salt = String(existingConfig.salt ?? '').trim()
  const passwordHash = String(existingConfig.passwordHash ?? '').trim()
  const iterations = Number(existingConfig.iterations)

  if (!username || !salt || !passwordHash || !Number.isFinite(iterations)) {
    return
  }

  if (username !== LEGACY_AUTH_USERNAME) {
    return
  }

  const legacyPasswordHash = createPasswordHash(LEGACY_AUTH_PASSWORD, salt, iterations)
  if (legacyPasswordHash !== passwordHash) {
    return
  }

  writeJsonFile(authFilePath, createAuthConfig())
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
  } else {
    migrateLegacyAuthConfigIfNeeded(nextPaths.authFile)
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
    title: 'Twarita Enterprises',
    icon: path.join(__dirname, 'assets', 'app-icon.ico'),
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

  ipcMain.handle('desktop:exportToDrive', async (_event, payload) => {
    ensureAuthenticatedSession()

    const folderName = String(payload?.folderName ?? '').trim()
    const files = Array.isArray(payload?.files) ? payload.files : []
    const normalizedFiles = files
      .map((file) => {
        const fileName = String(file?.fileName ?? '').trim()
        const fileBytes = Array.isArray(file?.bytes) ? Uint8Array.from(file.bytes) : null

        if (!fileName || !fileBytes || fileBytes.byteLength === 0) {
          return null
        }

        return {
          fileName,
          fileBytes,
        }
      })
      .filter(Boolean)

    if (!folderName) {
      throw new Error('Drive export folder name is required.')
    }

    if (normalizedFiles.length === 0) {
      throw new Error('No export files found to upload.')
    }

    const accessToken = await requestDesktopDriveAccessToken()
    const createdFolder = await createDriveFolder(folderName, accessToken)
    const uploadedFiles = await Promise.all(
      normalizedFiles.map((file) => {
        return uploadExcelFileToDrive({
          folderId: createdFolder.id,
          fileName: file.fileName,
          fileBytes: file.fileBytes,
          accessToken,
        })
      }),
    )

    return {
      folderName: createdFolder.name,
      folderId: createdFolder.id,
      uploadedFiles,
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
  app.setName('Twarita Enterprises')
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
