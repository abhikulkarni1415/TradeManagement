import { Box, Stack } from '@mui/material'
import { useMemo, useState } from 'react'
import { useTrade } from '../../context/tradeContextCore'
import { isWithinDateRange } from '../../hooks/useTradeCalculations'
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
  }

  const handleDeleteEntry = (entityId, entryId) => {
    const shouldDelete = window.confirm('Delete this work entry?')
    if (!shouldDelete) return

    deleteEntityEntry(entityType, entityId, entryId)
  }

  return (
    <Stack spacing={2.2}>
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
        <EntityEntryForm entities={entities} entityLabel={entityLabel} onSubmit={handleAddEntry} />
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