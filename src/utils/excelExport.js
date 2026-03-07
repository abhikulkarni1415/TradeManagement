import * as XLSX from 'xlsx'
import { toNumber } from '../hooks/useTradeCalculations'

export const exportCompanyDealsToExcel = (deals, fileName = 'company-deals.xlsx') => {
  if (!Array.isArray(deals) || deals.length === 0) return

  const worksheetRows = deals.map((deal) => {
    return {
      Date: deal.date,
      'Company Name': deal.companyName,
      'Material Weight': toNumber(deal.materialWeight),
      Rate: toNumber(deal.rate),
      'Total Cost': toNumber(deal.totalCost),
      'Advance Paid': toNumber(deal.advancePaid),
      Remaining: toNumber(deal.remaining),
    }
  })

  const worksheet = XLSX.utils.json_to_sheet(worksheetRows)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Company Deals')
  XLSX.writeFile(workbook, fileName)
}