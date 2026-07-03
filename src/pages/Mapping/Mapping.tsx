import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import {
  createMapping,
  deleteMapping,
  fetchMappingsList,
} from '../../../store/slices/mappingSlice'
import ReusableTable, { type TableAction } from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type MappingRow = {
  id: number
  prescriber_id: number
  product_id: number
  scheme_id: number
  is_active: boolean
}

const columns: ColumnDef<MappingRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'prescriber_id', header: 'Prescriber ID' },
  { accessorKey: 'product_id', header: 'Product ID' },
  { accessorKey: 'scheme_id', header: 'Scheme ID' },
  {
    accessorKey: 'is_active',
    header: 'Status',
    cell: ({ row }) => (row.original.is_active ? 'Active' : 'Inactive'),
  },
]

function Mapping() {
  const dispatch = useDispatch<AppDispatch>()
  const { items, isLoading, error } = useSelector((state: RootState) => state.mappingSlice)
  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createForm, setCreateForm] = useState({
    prescriber_id: '',
    product_id: '',
    scheme_id: '',
  })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<MappingRow | null>(null)

  useEffect(() => {
    dispatch(fetchMappingsList())
  }, [dispatch])

  const handleOpenCreate = () => {
    setCreateForm({
      prescriber_id: '',
      product_id: '',
      scheme_id: '',
    })
    setCreateError('')
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (
      !createForm.prescriber_id.trim() ||
      !createForm.product_id.trim() ||
      !createForm.scheme_id.trim()
    ) {
      setCreateError('Prescriber ID, product ID and scheme ID are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createMapping({
        prescriber_id: Number(createForm.prescriber_id),
        product_id: Number(createForm.product_id),
        scheme_id: Number(createForm.scheme_id),
      }),
    )

    if (createMapping.fulfilled.match(result)) {
      setCreateOpen(false)
      dispatch(fetchMappingsList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create mapping')
    }

    setCreateLoading(false)
  }

  const handleOpenDelete = (row: MappingRow) => {
    setDeleteTarget(row)
    setDeleteError('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteMapping(deleteTarget.id))
    if (deleteMapping.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchMappingsList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete mapping')
    }

    setDeleteLoading(false)
  }

  const actions: TableAction<MappingRow>[] = [
    { label: 'Delete', icon: 'delete', onClick: (row) => void handleOpenDelete(row) },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="Mapping"
            title="Mapping management screen"
            description="Review live mapping rows from the API in a reusable table."
          />
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:-mt-6 lg:self-auto"
        >
          Add mapping
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Mapping list</h2>
        {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
        <div className="overflow-x-auto">
          <ReusableTable
            columns={columns}
            data={items}
            actions={actions}
            emptyState={isLoading ? 'Loading mappings data...' : 'No mapping records found.'}
          />
        </div>
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Add mapping
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create mapping</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false)
                  setCreateError('')
                }}
                className="rounded-full border border-sky-200 px-3 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ['prescriber_id', 'Prescriber ID', '2'],
                ['product_id', 'Product ID', '1'],
                ['scheme_id', 'Scheme ID', '1'],
              ].map(([key, label, placeholder]) => (
                <label key={key} className="block text-sm font-medium text-slate-700">
                  {label}
                  <input
                    type="text"
                    value={createForm[key as keyof typeof createForm]}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, [key]: event.target.value }))
                    }
                    placeholder={`Enter ${placeholder}`}
                    className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />
                </label>
              ))}
            </div>

            {createError ? <p className="mt-3 text-sm font-medium text-rose-600">{createError}</p> : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false)
                  setCreateError('')
                }}
                className="rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleCreate()}
                disabled={createLoading}
                className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
              >
                {createLoading ? 'Saving...' : 'Add mapping'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[1.75rem] border border-rose-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">
                  Delete mapping
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Confirm deletion</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false)
                  setDeleteTarget(null)
                  setDeleteError('')
                }}
                className="rounded-full border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
              >
                Close
              </button>
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget ? `mapping #${deleteTarget.id}` : 'this mapping'}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError ? <p className="mt-4 text-sm font-medium text-rose-600">{deleteError}</p> : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false)
                  setDeleteTarget(null)
                  setDeleteError('')
                }}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleteLoading}
                className="rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-rose-300"
              >
                {deleteLoading ? 'Deleting...' : 'Delete mapping'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Mapping
