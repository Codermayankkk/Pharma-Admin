import type { ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import { createHq, deleteHq, fetchHqList, restoreHq } from '../../../store/slices/hqSlice'
import ReusableTable, { type TableAction } from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type HqRow = {
  id: number
  name: string
  is_active: boolean
  created_at: string
}

const columns: ColumnDef<HqRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'HQ Name' },
  {
    accessorKey: 'is_active',
    header: 'Status',
    cell: ({ row }) => (row.original.is_active ? 'Active' : 'Inactive'),
  },
  {
    accessorKey: 'created_at',
    header: 'Created At',
    cell: ({ row }) =>
      row.original.created_at ? new Date(row.original.created_at).toLocaleString() : '-',
  },
]

function Headquartar() {
  const dispatch = useDispatch<AppDispatch>()
  const { items, isLoading, error } = useSelector((state: RootState) => state.hqSlice)

  const [createOpen, setCreateOpen] = useState(false)
  const [hqName, setHqName] = useState('')
  const [createError, setCreateError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<HqRow | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    dispatch(fetchHqList())
  }, [dispatch])

  const handleCreate = async () => {
    const trimmedName = hqName.trim()
    if (!trimmedName) {
      setCreateError('HQ name is required')
      return
    }

    const result = await dispatch(createHq({ name: trimmedName }))
    if (createHq.fulfilled.match(result)) {
      setCreateOpen(false)
      setHqName('')
      setCreateError('')
      dispatch(fetchHqList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create HQ')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteHq(deleteTarget.id))
    if (deleteHq.fulfilled.match(result)) {
      setDeleteTarget(null)
      dispatch(fetchHqList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete HQ')
    }

    setDeleteLoading(false)
  }

  const actions: TableAction<HqRow>[] = [
    { label: 'Delete', icon: 'delete', onClick: (row) => setDeleteTarget(row) },
    {
      label: 'Restore',
      icon: 'restore',
      onClick: (row) => {
        void dispatch(restoreHq(row.id)).then((result) => {
          if (restoreHq.fulfilled.match(result)) {
            dispatch(fetchHqList())
          }
        })
      },
    },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="Headquartar(HQ)"
            title="HQ management screen"
            description="Review the live HQ list from the API."
          />
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add HQ
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">HQ list</h2>
        </div>
        {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
        <ReusableTable
          columns={columns}
          data={items}
          actions={actions}
          emptyState={isLoading ? 'Loading HQ data...' : 'No HQ records found.'}
        />
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
              Add HQ
            </p>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">Create new HQ</h3>
            <label className="mt-5 block text-sm font-medium text-slate-700">
              HQ name
              <input
                type="text"
                value={hqName}
                onChange={(event) => setHqName(event.target.value)}
                placeholder="Enter HQ name"
                className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            {createError ? <p className="mt-3 text-sm font-medium text-rose-600">{createError}</p> : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false)
                  setHqName('')
                  setCreateError('')
                }}
                className="rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleCreate()}
                className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Add HQ
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
              Confirm Delete
            </p>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">Delete HQ?</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {deleteTarget.name} will be deactivated. Do you want to continue?
            </p>

            {deleteError ? <p className="mt-3 text-sm font-medium text-rose-600">{deleteError}</p> : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError('')
                }}
                className="rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleteLoading}
                className="rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-rose-300"
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Headquartar
