import * as XLSX from 'xlsx'
import { toNumber } from '../hooks/useTradeCalculations'

const createWorkbookFromRows = (rows, sheetName, fileName) => {
  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31))
  XLSX.writeFile(workbook, fileName)
}

export const exportCompanyDealsToExcel = (deals, fileName = 'company-deals.xlsx') => {
  if (!Array.isArray(deals) || deals.length === 0) return

  const worksheetRows = deals.map((deal) => {
    return {
      Date: deal.date,
      'Company Name': deal.companyName,
      'Unloading Weight': toNumber(deal.unloadingWeight ?? deal.materialWeight),
      'Vehicle Number': deal.vehicleNumber ?? '',
      Location: deal.location ?? '',
      Rate: toNumber(deal.rate),
      'Total Cost': toNumber(deal.totalCost),
      'Advance Paid': toNumber(deal.advancePaid),
      Remaining: toNumber(deal.remaining),
    }
  })

  createWorkbookFromRows(worksheetRows, 'Company Deals', fileName)
}

export const exportEntityEntriesToExcel = (
  entries,
  {
    fileName = 'entity-entries.xlsx',
    entityType = 'jcb',
    entityLabel = 'Entity',
  } = {},
) => {
  if (!Array.isArray(entries) || entries.length === 0) return

  const worksheetRows = entries.map((entry) => {
    const row = {
      Date: entry.date,
      [`${entityLabel} Name`]: entry.entityName,
      'Vehicle Number': entry.vehicleNumber ?? '',
      Description: entry.description ?? '',
      'Loading Weight': toNumber(entry.loadingWeight),
      'Price Per Ton': toNumber(entry.pricePerTon),
      'Total Price Amount': toNumber(entry.amount),
      'Updated Balance': toNumber(entry.balanceAfter),
    }

    if (entityType === 'transport') {
      row['Unloading Weight'] = toNumber(entry.unloadingWeight)
      row['Miscellaneous Amount'] = toNumber(entry.miscellaneousAmount)
      row['Miscellaneous Description'] = entry.miscellaneousDescription ?? ''
    }

    return row
  })

  createWorkbookFromRows(worksheetRows, `${entityLabel} Entries`, fileName)
}

export const exportFilteredReportToExcel = (rows, fileName = 'filtered-report.xlsx') => {
  if (!Array.isArray(rows) || rows.length === 0) return

  const worksheetRows = rows.map((row) => {
    return {
      Date: row.date,
      Module: row.moduleLabel,
      Name: row.name,
      'Company Name': row.companyName ?? '',
      'Transport Name': row.transportName ?? '',
      'Loading & Unloading Name': row.loadingName ?? '',
      'Vehicle Number': row.vehicleNumber ?? '',
      'Description / Location': row.description || row.location || '',
      'Loading Weight': toNumber(row.loadingWeight),
      'Unloading Weight': toNumber(row.unloadingWeight),
      'Rate / Price Per Ton': toNumber(row.rate),
      'Total Amount': toNumber(row.amount),
      'Advance Paid': toNumber(row.advancePaid),
      Remaining: toNumber(row.remaining),
      'Updated Balance': toNumber(row.balanceAfter),
    }
  })

  createWorkbookFromRows(worksheetRows, 'Filtered Report', fileName)
}