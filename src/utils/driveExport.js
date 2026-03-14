import dayjs from 'dayjs'
import {
  buildCompanyDealsExcelBuffer,
  buildCustomerDealsExcelBuffer,
  buildEntityEntriesExcelBuffer,
} from './excelExport'
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_DRIVE_SCOPE,
} from './driveConfig'

const DRIVE_FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder'
const EXCEL_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

let tokenClient = null

const isDesktopDriveExportAvailable = () => {
  return typeof window !== 'undefined' && Boolean(window.desktopAPI?.exportToDrive)
}

const initializeTokenClient = () => {
  if (!GOOGLE_CLIENT_ID) {
    throw new Error('Google Drive client ID is missing. Update electron/drive-config.json.')
  }

  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    throw new Error(
      'Google Sign-In library not loaded. Ensure index.html includes: https://accounts.google.com/gsi/client',
    )
  }

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_DRIVE_SCOPE,
      prompt: 'consent',
    })
  }

  return tokenClient
}

const requestAccessToken = () => {
  return new Promise((resolve, reject) => {
    const client = initializeTokenClient()
    client.callback = (response) => {
      if (response.error) {
        reject(new Error(response.error))
        return
      }

      resolve(response.access_token)
    }

    client.requestAccessToken()
  })
}

const getDriveErrorMessage = async (response) => {
  try {
    const payload = await response.json()
    return payload?.error?.message || `Google Drive request failed (${response.status}).`
  } catch {
    return `Google Drive request failed (${response.status}).`
  }
}

const createDriveFolder = async (folderName, accessToken) => {
  const response = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name', {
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

const uploadExcelFileToDrive = async ({ folderId, fileName, workbookBuffer, accessToken }) => {
  const boundary = `trade-management-${Date.now()}`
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
    new Blob([workbookBuffer], { type: EXCEL_MIME_TYPE }),
    `\r\n--${boundary}--`,
  ], {
    type: `multipart/related; boundary=${boundary}`,
  })

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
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

const serializeWorkbookBuffer = (workbookBuffer) => {
  return Array.from(new Uint8Array(workbookBuffer))
}

const flattenEntityEntries = (entities) => {
  return entities.flatMap((entity) => {
    return entity.entries.map((entry) => {
      return {
        id: `${entity.id}-${entry.id}`,
        entryId: entry.id,
        entityId: entity.id,
        entityName: entity.name,
        date: entry.date,
        description: entry.description,
        vehicleNumber: entry.vehicleNumber,
        location: entry.location,
        loadingWeight: entry.loadingWeight,
        unloadingWeight: entry.unloadingWeight,
        pricePerTon: entry.pricePerTon,
        miscellaneousAmount: entry.miscellaneousAmount,
        miscellaneousDescription: entry.miscellaneousDescription,
        category: entry.category,
        amount: entry.amount,
        balanceAfter: entry.balanceAfter,
      }
    })
  })
}

const buildDriveExportFiles = ({
  companyDeals,
  customerDeals,
  jcbEntities,
  transportEntities,
  exportDate,
}) => {
  const companyWorkbookBuffer = buildCompanyDealsExcelBuffer(companyDeals)
  const customerWorkbookBuffer = buildCustomerDealsExcelBuffer(customerDeals)

  const loadingEntries = flattenEntityEntries(jcbEntities)
  const loadingWorkbookBuffer = buildEntityEntriesExcelBuffer(loadingEntries, {
    entityType: 'jcb',
    entityLabel: 'Loading & Unloading',
  })

  const transportEntries = flattenEntityEntries(transportEntities)
  const transportWorkbookBuffer = buildEntityEntriesExcelBuffer(transportEntries, {
    entityType: 'transport',
    entityLabel: 'Transport',
  })

  return [
    {
      fileName: `company-data-${exportDate}.xlsx`,
      workbookBuffer: companyWorkbookBuffer,
    },
    {
      fileName: `customer-data-${exportDate}.xlsx`,
      workbookBuffer: customerWorkbookBuffer,
    },
    {
      fileName: `loading-unloading-data-${exportDate}.xlsx`,
      workbookBuffer: loadingWorkbookBuffer,
    },
    {
      fileName: `transport-data-${exportDate}.xlsx`,
      workbookBuffer: transportWorkbookBuffer,
    },
  ].filter((file) => Boolean(file.workbookBuffer))
}

export const exportTradeDataToDrive = async ({
  companyDeals,
  customerDeals = [],
  jcbEntities,
  transportEntities,
}) => {
  const exportDate = dayjs().format('YYYY-MM-DD')
  const exportableFiles = buildDriveExportFiles({
    companyDeals,
    customerDeals,
    jcbEntities,
    transportEntities,
    exportDate,
  })

  if (exportableFiles.length === 0) {
    throw new Error('No entries found to export.')
  }

  const folderName = `Trade Export ${exportDate}`

  if (isDesktopDriveExportAvailable()) {
    return window.desktopAPI.exportToDrive({
      folderName,
      files: exportableFiles.map((file) => {
        return {
          fileName: file.fileName,
          bytes: serializeWorkbookBuffer(file.workbookBuffer),
        }
      }),
    })
  }

  const accessToken = await requestAccessToken()
  const createdFolder = await createDriveFolder(folderName, accessToken)

  const uploadedFiles = await Promise.all(
    exportableFiles.map((file) => {
      return uploadExcelFileToDrive({
        folderId: createdFolder.id,
        fileName: file.fileName,
        workbookBuffer: file.workbookBuffer,
        accessToken,
      })
    }),
  )

  return {
    folderName: createdFolder.name,
    folderId: createdFolder.id,
    uploadedFiles,
  }
}
