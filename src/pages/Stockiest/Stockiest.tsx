import type { ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import { base_url, endpoints } from '../../../store/constants'
import {
  createStockiest,
  deleteStockiest,
  fetchStockiestById,
  fetchStockiestList,
  restoreStockiest,
  updateStockiest,
  type StockiestCreatePayload,
} from '../../../store/slices/stockiestSlice'
import { AxiosService } from '../../../store/service'
import ReusableTable, { type TableAction } from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type StockiestRow = {
  id: number
  name: string
  drug_license: string
  gst_no: string
  bank_details: string | null
  address: string
  city: string | null
  state: string | null
  pincode: string | null
  country: string | null
  contact_person: string | null
  contact_number: string | null
  hq_id: number
  is_active: boolean
}

type HqOption = {
  id: number
  name: string
}

const columns: ColumnDef<StockiestRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Stockiest Name' },
  { accessorKey: 'drug_license', header: 'Drug License' },
  { accessorKey: 'gst_no', header: 'GST No' },
  { accessorKey: 'address', header: 'Address' },
]

function Stockiest() {
  const dispatch = useDispatch<AppDispatch>()
  const { items, isLoading, error } = useSelector((state: RootState) => state.stockiestSlice)
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)

  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [selectedStockiest, setSelectedStockiest] = useState<StockiestRow | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [editTarget, setEditTarget] = useState<StockiestRow | null>(null)
  const [editForm, setEditForm] = useState({
    name: '',
    drug_license: '',
    gst_no: '',
    bank_details: '',
    address: '',
    contact_person: '',
    contact_number: '',
    pincode: '',
    hq_id: '',
  })

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<StockiestRow | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [hqOptions, setHqOptions] = useState<HqOption[]>([])
  const [hqLoading, setHqLoading] = useState(false)
  const [hqError, setHqError] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createForm, setCreateForm] = useState({
    name: '',
    drug_license: '',
    gst_no: '',
    bank_details: '',
    address: '',
    contact_person: '',
    contact_number: '',
    pincode: '',
    hq_id: '',
  })

  useEffect(() => {
    dispatch(fetchStockiestList())
  }, [dispatch])

  useEffect(() => {
    const loadHqOptions = async () => {
      setHqLoading(true)
      setHqError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: endpoints.dropdown('hq'),
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as { data?: HqOption[] } | HqOption[]
        setHqOptions(Array.isArray(responseData) ? responseData : responseData.data ?? [])
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to fetch HQ dropdown'
        setHqError(message)
      } finally {
        setHqLoading(false)
      }
    }

    loadHqOptions()
  }, [accessToken])

  const handleShowDetails = async (id: number) => {
    setDetailsOpen(true)
    setDetailsLoading(true)
    setDetailsError('')

    const result = await dispatch(fetchStockiestById(id))
    if (fetchStockiestById.fulfilled.match(result)) {
      setSelectedStockiest(result.payload)
    } else {
      setSelectedStockiest(null)
      setDetailsError((result.payload as string) ?? 'Failed to fetch stockiest details')
    }

    setDetailsLoading(false)
  }

  const handleOpenEdit = (row: StockiestRow) => {
    setEditTarget(row)
    setEditForm({
      name: row.name,
      drug_license: row.drug_license,
      gst_no: row.gst_no,
      bank_details: row.bank_details ?? '',
      address: row.address,
      contact_person: row.contact_person ?? '',
      contact_number: row.contact_number ?? '',
      pincode: row.pincode ?? '',
      hq_id: String(row.hq_id),
    })
    setEditError('')
    setEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editTarget) return
    setEditLoading(true)
    setEditError('')

    const result = await dispatch(
      updateStockiest({
        id: editTarget.id,
        name: editForm.name.trim(),
        drug_license: editForm.drug_license.trim(),
        gst_no: editForm.gst_no.trim(),
        bank_details: editForm.bank_details.trim() || null,
        address: editForm.address.trim(),
        contact_person: editForm.contact_person.trim() || null,
        contact_number: editForm.contact_number.trim(),
        pincode: editForm.pincode.trim(),
        hq_id: Number(editForm.hq_id),
        is_active: editTarget.is_active,
      }),
    )

    if (updateStockiest.fulfilled.match(result)) {
      setEditOpen(false)
      setEditTarget(null)
      dispatch(fetchStockiestList())
    } else {
      setEditError((result.payload as string) ?? 'Failed to update stockiest')
    }

    setEditLoading(false)
  }

  const handleOpenDelete = (row: StockiestRow) => {
    setDeleteTarget(row)
    setDeleteError('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteStockiest(deleteTarget.id))
    if (deleteStockiest.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchStockiestList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete stockiest')
    }

    setDeleteLoading(false)
  }

  const handleRestore = async (id: number) => {
    const result = await dispatch(restoreStockiest(id))
    if (restoreStockiest.fulfilled.match(result)) {
      dispatch(fetchStockiestList())
    }
  }

  const handleCreate = async () => {
    if (!createForm.name.trim() || !createForm.hq_id.trim()) {
      setCreateError('Name and HQ are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const payload: StockiestCreatePayload = {
      name: createForm.name.trim(),
      drug_license: createForm.drug_license.trim(),
      gst_no: createForm.gst_no.trim(),
      bank_details: createForm.bank_details.trim(),
      address: createForm.address.trim(),
      contact_person: createForm.contact_person.trim(),
      contact_number: createForm.contact_number.trim(),
      pincode: createForm.pincode.trim(),
      hq_id: Number(createForm.hq_id),
    }

    const result = await dispatch(createStockiest(payload))
    if (createStockiest.fulfilled.match(result)) {
      setCreateOpen(false)
      setCreateForm({
        name: '',
        drug_license: '',
        gst_no: '',
        bank_details: '',
        address: '',
        contact_person: '',
        contact_number: '',
        pincode: '',
        hq_id: '',
      })
      dispatch(fetchStockiestList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create stockiest')
    }

    setCreateLoading(false)
  }

  const actions: TableAction<StockiestRow>[] = [
    { label: 'Show details', icon: 'view', onClick: (row) => void handleShowDetails(row.id) },
    { label: 'Update details', icon: 'edit', onClick: (row) => handleOpenEdit(row) },
    { label: 'Delete', icon: 'delete', onClick: (row) => handleOpenDelete(row) },
    { label: 'Restore', icon: 'restore', onClick: (row) => void handleRestore(row.id) },
  ]

  const renderField = (key: keyof typeof createForm, label: string, placeholder: string) => (
    <label key={key} className="block text-sm font-medium text-slate-700">
      {label}
      <input
        type="text"
        value={createForm[key]}
        onChange={(event) => setCreateForm((prev) => ({ ...prev, [key]: event.target.value }))}
        placeholder={`Enter ${placeholder}`}
        className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
      />
    </label>
  )

  const renderTextField = (key: keyof typeof createForm, label: string, placeholder: string) =>
    renderField(key, label, placeholder)

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="stockiest"
            title="Stockiest management screen"
            description="Keep stockiest records visible with a reusable table and action buttons."
          />
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add stockiest
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Stockiest list</h2>
        {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
        <ReusableTable
          columns={columns}
          data={items}
          actions={actions}
          emptyState={isLoading ? 'Loading stockiest data...' : 'No stockiest records found.'}
        />
      </div>

      {detailsOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Stockiest details
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">View stockiest</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailsOpen(false)
                  setDetailsLoading(false)
                  setDetailsError('')
                  setSelectedStockiest(null)
                }}
                className="rounded-full border border-sky-200 px-3 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Close
              </button>
            </div>

            {detailsLoading ? (
              <p className="mt-6 text-sm text-slate-600">Loading stockiest details...</p>
            ) : detailsError ? (
              <p className="mt-6 text-sm font-medium text-rose-600">{detailsError}</p>
            ) : selectedStockiest ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ['ID', selectedStockiest.id],
                  ['Name', selectedStockiest.name],
                  ['Drug License', selectedStockiest.drug_license],
                  ['GST No', selectedStockiest.gst_no],
                  ['Bank Details', selectedStockiest.bank_details ?? '-'],
                  ['Address', selectedStockiest.address],
                  ['City', selectedStockiest.city ?? '-'],
                  ['State', selectedStockiest.state ?? '-'],
                  ['Pincode', selectedStockiest.pincode ?? '-'],
                  ['Country', selectedStockiest.country ?? '-'],
                  ['Contact Person', selectedStockiest.contact_person ?? '-'],
                  ['Contact Number', selectedStockiest.contact_number ?? '-'],
                  ['HQ ID', selectedStockiest.hq_id],
                  ['Status', selectedStockiest.is_active ? 'Active' : 'Inactive'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-sky-100 bg-sky-50/50 px-4 py-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-500">
                      {label}
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-900">{String(value)}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {editOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Update stockiest
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Edit details</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditOpen(false)
                  setEditTarget(null)
                  setEditError('')
                }}
                className="rounded-full border border-sky-200 px-3 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ['name', 'Name', 'Name'],
                ['drug_license', 'Drug License', 'Drug License'],
                ['gst_no', 'GST No', 'GST No'],
                ['bank_details', 'Bank Details', 'Bank Details'],
                ['address', 'Address', 'Address'],
                ['contact_person', 'Contact Person', 'Contact Person'],
                ['contact_number', 'Contact Number', 'Contact Number'],
                ['pincode', 'Pincode', 'Pincode'],
              ].map(([key, label, placeholder]) => (
                <label key={key} className="block text-sm font-medium text-slate-700">
                  {label}
                  <input
                    type="text"
                    value={editForm[key as keyof typeof editForm] as string | number}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, [key]: event.target.value }))
                    }
                    placeholder={`Enter ${placeholder}`}
                    className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />
                </label>
              ))}
              <label className="block text-sm font-medium text-slate-700">
                HQ
                <select
                  value={editForm.hq_id}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, hq_id: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select HQ</option>
                  {hqLoading ? (
                    <option value="" disabled>
                      Loading HQ...
                    </option>
                  ) : null}
                  {hqOptions.map((hq) => (
                    <option key={hq.id} value={hq.id}>
                      {hq.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {editError ? <p className="mt-3 text-sm font-medium text-rose-600">{editError}</p> : null}
            {hqError ? <p className="mt-3 text-sm font-medium text-rose-600">{hqError}</p> : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setEditOpen(false)
                  setEditTarget(null)
                  setEditError('')
                }}
                className="rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleUpdate()}
                disabled={editLoading}
                className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
              >
                {editLoading ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
              Confirm Delete
            </p>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">Delete stockiest?</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {deleteTarget?.name ?? 'This stockiest'} will be deactivated. Do you want to continue?
            </p>

            {deleteError ? <p className="mt-3 text-sm font-medium text-rose-600">{deleteError}</p> : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false)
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

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Add stockiest
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create stockiest</h3>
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
              {renderTextField('name', 'Name', 'Name')}
              {renderTextField('drug_license', 'Drug License', 'Drug License')}
              {renderTextField('gst_no', 'GST No', 'GST No')}
              {renderTextField('bank_details', 'Bank Details', 'Bank Details')}
              {renderTextField('address', 'Address', 'Address')}
              {renderTextField('contact_person', 'Contact Person', 'Contact Person')}
              {renderTextField('contact_number', 'Contact Number', 'Contact Number')}
              {renderTextField('pincode', 'Pincode', 'Pincode')}
              <label className="block text-sm font-medium text-slate-700">
                HQ
                <select
                  value={createForm.hq_id}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, hq_id: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select HQ</option>
                  {hqLoading ? (
                    <option value="" disabled>
                      Loading HQ...
                    </option>
                  ) : null}
                  {hqOptions.map((hq) => (
                    <option key={hq.id} value={hq.id}>
                      {hq.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {createError ? <p className="mt-3 text-sm font-medium text-rose-600">{createError}</p> : null}
            {hqError ? <p className="mt-3 text-sm font-medium text-rose-600">{hqError}</p> : null}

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
                {createLoading ? 'Saving...' : 'Add stockiest'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Stockiest
