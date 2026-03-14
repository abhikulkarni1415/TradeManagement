import { Box, Button, Stack } from '@mui/material'
import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTrade } from '../../context/tradeContextCore'
import { useToast } from '../../context/ToastContext'
import { isWithinDateRange } from '../../hooks/useTradeCalculations'
import { exportEntityEntriesToExcel } from '../../utils/excelExport'
import FilterBar from '../common/FilterBar'
import EntitiesBalanceTable from './EntitiesBalanceTable'
import EntityEntriesTable from './EntityEntriesTable'
import EntityEntryForm from './EntityEntryForm'
import EntityForm from './EntityForm'

const EntityModule = ({ entityType, entityLabel }) => {
  const {
    jcbEntities,
    transportEntities,
    addEntity,
    deleteEntity,
    addEntityEntry,
    deleteEntityEntry,
  } = useTrade()
  const { showSuccess } = useToast()

  const entities = entityType === 'jcb' ? jcbEntities : transportEntities

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [entityName, setEntityName] = useState('')

  const entityOptions = useMemo(() => {
    return entities.map((entity) => entity.name)
  }, [entities])

  const entryRows = useMemo(() => {
    return entities.flatMap((entity) =>
      entity.entries.map((entry) => ({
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
      })),
    )
  }, [entities])

  const filteredEntryRows = useMemo(() => {
    return entryRows.filter((entry) => {
      const matchesEntity = !entityName || entry.entityName === entityName
      const matchesDate = isWithinDateRange(entry.date, startDate, endDate)

      return matchesEntity && matchesDate
    })
  }, [entryRows, entityName, startDate, endDate])

  const handleAddEntity = (entityData) => {
    addEntity(entityType, entityData)
    showSuccess('Data Saved Successfully')
  }

  const handleDeleteEntity = (entityId) => {
    const shouldDelete = window.confirm(
      `Delete this ${entityLabel}? Its entries will also be removed.`,
    )
    if (!shouldDelete) return

    deleteEntity(entityType, entityId)
  }

  const handleAddEntry = (entityId, entryData) => {
    addEntityEntry(entityType, entityId, entryData)
    showSuccess('Data Saved Successfully')
  }

  const handleDeleteEntry = (entityId, entryId) => {
    const shouldDelete = window.confirm('Delete this work entry?')
    if (!shouldDelete) return

    deleteEntityEntry(entityType, entityId, entryId)
  }

  const handleExportEntries = () => {
    const fileName = entityType === 'transport'
      ? 'transport-entries.xlsx'
      : 'loading-unloading-entries.xlsx'

    exportEntityEntriesToExcel(filteredEntryRows, {
      fileName,
      entityType,
      entityLabel,
    })
  }

  return (
    <Stack spacing={2.2} sx={{ minWidth: 0 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="flex-end" sx={{ minWidth: 0 }}>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<Download size={16} />}
          onClick={handleExportEntries}
          disabled={filteredEntryRows.length === 0}
        >
          Export to Excel
        </Button>
      </Stack>

      <FilterBar
        startDate={startDate}
        endDate={endDate}
        entityName={entityName}
        entityLabel={`${entityLabel} Name`}
        entityOptions={entityOptions}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onEntityNameChange={setEntityName}
      />

      <Box
        sx={{
          display: 'grid',
          gap: 2.2,
          gridTemplateColumns: {
            xs: '1fr',
            lg: 'repeat(2, minmax(0, 1fr))',
          },
        }}
      >
        <EntityForm entityLabel={entityLabel} onSubmit={handleAddEntity} />
        <EntityEntryForm
          entities={entities}
          entityType={entityType}
          entityLabel={entityLabel}
          onSubmit={handleAddEntry}
        />
      </Box>

      <EntitiesBalanceTable
        entities={entities}
        entityLabel={entityLabel}
        onDeleteEntity={handleDeleteEntity}
      />

      <EntityEntriesTable
        rows={filteredEntryRows}
        entityLabel={entityLabel}
        entityType={entityType}
        onDeleteEntry={handleDeleteEntry}
      />
    </Stack>
  )
}

export default EntityModule