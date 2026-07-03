import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../store/configStore'
import { base_url, endpoints } from '../../store/constants'
import { AxiosService } from '../../store/service'
import { uploadSecondarySupplyFile } from '../../store/slices/secondarySupplySlice'
import {
  createSecondarySupply,
  deleteSecondarySupply,
  fetchSecondarySuppliesList,
  updateSecondarySupply,
} from '../../store/slices/secondarySuppliesSlice'
import ReusableTable from '../components/ReusableTable'
import SectionHeader from '../components/SectionHeader'

type SupplyRow = {
  id: number
  stockiest_id: number
  stockiest_name: string
  retailer_name: string
  product_id: number
  product_name: string
  purchased_qty: number
  scheme_id: number | null
  scheme_name: string | null
  scheme_qty: number
  invoice_date: string
}

type DropdownItem = {
  id: number
  name: string
}

const columns: ColumnDef<SupplyRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'stockiest_id', header: 'Stockiest ID' },
  { accessorKey: 'stockiest_name', header: 'Stockiest Name' },
  { accessorKey: 'retailer_name', header: 'Retailer Name' },
  { accessorKey: 'product_id', header: 'Product ID' },
  { accessorKey: 'product_name', header: 'Product Name' },
  { accessorKey: 'purchased_qty', header: 'Purchased Qty' },
  { accessorKey: 'scheme_id', header: 'Scheme ID', cell: ({ row }) => row.original.scheme_id ?? '-' },
  {
    accessorKey: 'scheme_name',
    header: 'Scheme Name',
    cell: ({ row }) => row.original.scheme_name ?? '-',
  },
  { accessorKey: 'scheme_qty', header: 'Scheme Qty' },
  { accessorKey: 'invoice_date', header: 'Invoice Date' },
]

function SecondarySupply() {
  const dispatch = useDispatch<AppDispatch>()
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)
  const { items, isLoading, error: listError } = useSelector(
    (state: RootState) => state.secondarySuppliesSlice,
  )
  const { isUploading, error, message } = useSelector(
    (state: RootState) => state.secondarySupplySlice,
  )
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [editTarget, setEditTarget] = useState<SupplyRow | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<SupplyRow | null>(null)
  const [stockiestOptions, setStockiestOptions] = useState<DropdownItem[]>([])
  const [productOptions, setProductOptions] = useState<DropdownItem[]>([])
  const [schemeOptions, setSchemeOptions] = useState<DropdownItem[]>([])
  const [dropdownLoading, setDropdownLoading] = useState(false)
  const [dropdownError, setDropdownError] = useState('')
  const [createForm, setCreateForm] = useState({
    stockiest_id: '',
    retailer_name: '',
    product_id: '',
    purchased_qty: '',
    scheme_id: '',
    scheme_qty: '',
    invoice_date: '',
  })
  const [editForm, setEditForm] = useState({
    stockiest_id: '',
    retailer_name: '',
    product_id: '',
    purchased_qty: '',
    scheme_id: '',
    scheme_qty: '',
    invoice_date: '',
  })

  useEffect(() => {
    dispatch(fetchSecondarySuppliesList())
  }, [dispatch])

  useEffect(() => {
    const loadDropdowns = async () => {
      setDropdownLoading(true)
      setDropdownError('')

      try {
        const [stockiestResponse, productResponse, schemeResponse] = await Promise.allSettled([
          AxiosService({
            method: 'get',
            base_url,
            endPoint: endpoints.dropdown('stockiests'),
            isAuth: true,
            accessToken,
          }),
          AxiosService({
            method: 'get',
            base_url,
            endPoint: endpoints.dropdown('products'),
            isAuth: true,
            accessToken,
          }),
          AxiosService({
            method: 'get',
            base_url,
            endPoint: endpoints.dropdown('schemes'),
            isAuth: true,
            accessToken,
          }),
        ])

        if (stockiestResponse.status === 'fulfilled') {
          const stockiestData = stockiestResponse.value.data as
            | { data?: DropdownItem[] }
            | DropdownItem[]
          setStockiestOptions(
            Array.isArray(stockiestData) ? stockiestData : stockiestData.data ?? [],
          )
        }

        if (productResponse.status === 'fulfilled') {
          const productData = productResponse.value.data as
            | { data?: DropdownItem[] }
            | DropdownItem[]
          setProductOptions(Array.isArray(productData) ? productData : productData.data ?? [])
        }

        if (schemeResponse.status === 'fulfilled') {
          const schemeData = schemeResponse.value.data as
            | { data?: DropdownItem[] }
            | DropdownItem[]
          setSchemeOptions(Array.isArray(schemeData) ? schemeData : schemeData.data ?? [])
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load dropdown data'
        setDropdownError(message)
      } finally {
        setDropdownLoading(false)
      }
    }

    loadDropdowns()
  }, [accessToken])

  const handleUpload = async () => {
    if (!selectedFile) return

    const result = await dispatch(uploadSecondarySupplyFile(selectedFile))
    if (uploadSecondarySupplyFile.fulfilled.match(result)) {
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleOpenCreate = () => {
    setCreateForm({
      stockiest_id: '',
      retailer_name: '',
      product_id: '',
      purchased_qty: '',
      scheme_id: '',
      scheme_qty: '',
      invoice_date: '',
    })
    setCreateError('')
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (
      !createForm.stockiest_id ||
      !createForm.retailer_name.trim() ||
      !createForm.product_id ||
      !createForm.purchased_qty ||
      !createForm.invoice_date
    ) {
      setCreateError('Stockiest, retailer, product, purchased qty and invoice date are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createSecondarySupply({
        stockiest_id: Number(createForm.stockiest_id),
        retailer_name: createForm.retailer_name.trim(),
        product_id: Number(createForm.product_id),
        purchased_qty: Number(createForm.purchased_qty),
        scheme_id: createForm.scheme_id ? Number(createForm.scheme_id) : null,
        scheme_qty: createForm.scheme_qty ? Number(createForm.scheme_qty) : 0,
        invoice_date: createForm.invoice_date,
      }),
    )

    if (createSecondarySupply.fulfilled.match(result)) {
      setCreateOpen(false)
      dispatch(fetchSecondarySuppliesList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create secondary supply')
    }

    setCreateLoading(false)
  }

  const handleOpenEdit = (row: SupplyRow) => {
    setEditTarget(row)
    setEditForm({
      stockiest_id: String(row.stockiest_id),
      retailer_name: row.retailer_name,
      product_id: String(row.product_id),
      purchased_qty: String(row.purchased_qty),
      scheme_id: row.scheme_id ? String(row.scheme_id) : '',
      scheme_qty: String(row.scheme_qty),
      invoice_date: row.invoice_date,
    })
    setEditError('')
    setEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editTarget) return

    if (
      !editForm.stockiest_id ||
      !editForm.retailer_name.trim() ||
      !editForm.product_id ||
      !editForm.purchased_qty ||
      !editForm.invoice_date
    ) {
      setEditError('Stockiest, retailer, product, purchased qty and invoice date are required')
      return
    }

    setEditLoading(true)
    setEditError('')

    const result = await dispatch(
      updateSecondarySupply({
        id: editTarget.id,
        stockiest_id: Number(editForm.stockiest_id),
        retailer_name: editForm.retailer_name.trim(),
        product_id: Number(editForm.product_id),
        purchased_qty: Number(editForm.purchased_qty),
        scheme_id: editForm.scheme_id ? Number(editForm.scheme_id) : null,
        scheme_qty: editForm.scheme_qty ? Number(editForm.scheme_qty) : 0,
        invoice_date: editForm.invoice_date,
      }),
    )

    if (updateSecondarySupply.fulfilled.match(result)) {
      setEditOpen(false)
      setEditTarget(null)
      dispatch(fetchSecondarySuppliesList())
    } else {
      setEditError((result.payload as string) ?? 'Failed to update secondary supply')
    }

    setEditLoading(false)
  }

  const handleOpenDelete = (row: SupplyRow) => {
    setDeleteTarget(row)
    setDeleteError('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteSecondarySupply(deleteTarget.id))
    if (deleteSecondarySupply.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchSecondarySuppliesList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete secondary supply')
    }

    setDeleteLoading(false)
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="SecondarySupply"
            title="Secondary supply upload"
            description="Bulk upload CSV files and review the secondary supply data below."
          />
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add secondary supply
        </button>
      </div>

      <div className="mb-5 rounded-[1.75rem] border border-dashed border-sky-200 bg-white p-5 shadow-sm shadow-sky-100/60 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-500">
          Bulk upload CSV
        </p>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            className="block h-12 w-full rounded-xl border border-sky-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 file:mr-4 file:rounded-full file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-sky-700 md:flex-1"
          />
          <button
            type="button"
            onClick={() => void handleUpload()}
            disabled={!selectedFile || isUploading}
            className="h-12 shrink-0 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300 md:px-6"
          >
            {isUploading ? 'Uploading...' : 'Upload file'}
          </button>
        </div>
        {selectedFile ? (
          <p className="mt-3 text-sm text-slate-600">Selected file: {selectedFile.name}</p>
        ) : null}
        {message ? <p className="mt-3 text-sm font-medium text-emerald-600">{message}</p> : null}
        {error ? <p className="mt-3 text-sm font-medium text-rose-600">{error}</p> : null}
      </div>

      {listError ? <p className="mb-3 text-sm font-medium text-rose-600">{listError}</p> : null}
      <div className="md:hidden">
        {isLoading ? (
          <div className="rounded-[1.75rem] border border-sky-100 bg-white p-6 text-sm text-slate-600 shadow-sm shadow-sky-100/60">
            Loading secondary supply data...
          </div>
        ) : items.length > 0 ? (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-[1.5rem] border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60"
              >
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['ID', item.id],
                    ['Stockiest ID', item.stockiest_id],
                    ['Stockiest Name', item.stockiest_name],
                    ['Retailer Name', item.retailer_name],
                    ['Product ID', item.product_id],
                    ['Product Name', item.product_name],
                    ['Purchased Qty', item.purchased_qty],
                    ['Scheme ID', item.scheme_id ?? '-'],
                    ['Scheme Name', item.scheme_name ?? '-'],
                    ['Scheme Qty', item.scheme_qty],
                    ['Invoice Date', item.invoice_date],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-sky-50/60 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-500">
                        {label}
                      </p>
                      <p className="mt-1 break-words text-sm font-medium text-slate-900">
                        {String(value)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="inline-flex items-center justify-center rounded-full bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                  >
                    Update details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenDelete(item)}
                    className="inline-flex items-center justify-center rounded-full bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[1.75rem] border border-sky-100 bg-white p-6 text-sm text-slate-500 shadow-sm shadow-sky-100/60">
            No secondary supply records found.
          </div>
        )}
      </div>

      <div className="hidden md:block">
        <ReusableTable
          columns={columns}
          data={items}
          actions={[
            { label: 'Update details', icon: 'edit', onClick: (row: SupplyRow) => void handleOpenEdit(row) },
            { label: 'Delete', icon: 'delete', onClick: (row: SupplyRow) => void handleOpenDelete(row) },
          ]}
          emptyState={
            isLoading ? 'Loading secondary supply data...' : 'No secondary supply records found.'
          }
        />
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">Add secondary supply</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create secondary supply</h3>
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
              <label className="block text-sm font-medium text-slate-700">
                Stockiest
                <select
                  value={createForm.stockiest_id}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, stockiest_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select stockiest</option>
                  {dropdownLoading ? <option value="">Loading...</option> : null}
                  {stockiestOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Retailer Name
                <input
                  type="text"
                  value={createForm.retailer_name}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, retailer_name: event.target.value }))}
                  placeholder="Enter retailer name"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Product
                <select
                  value={createForm.product_id}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, product_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select product</option>
                  {productOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Purchased Qty
                <input
                  type="number"
                  value={createForm.purchased_qty}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, purchased_qty: event.target.value }))}
                  placeholder="Enter purchased qty"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Scheme
                <select
                  value={createForm.scheme_id}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, scheme_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select scheme</option>
                  {schemeOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Scheme Qty
                <input
                  type="number"
                  value={createForm.scheme_qty}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, scheme_qty: event.target.value }))}
                  placeholder="Enter scheme qty"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                Invoice Date
                <input
                  type="date"
                  value={createForm.invoice_date}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, invoice_date: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
            </div>
            {dropdownError ? <p className="mt-3 text-sm font-medium text-rose-600">{dropdownError}</p> : null}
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
                {createLoading ? 'Saving...' : 'Add secondary supply'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">Update secondary supply</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Edit secondary supply</h3>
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
              <label className="block text-sm font-medium text-slate-700">
                Stockiest
                <select
                  value={editForm.stockiest_id}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, stockiest_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select stockiest</option>
                  {stockiestOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Retailer Name
                <input
                  type="text"
                  value={editForm.retailer_name}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, retailer_name: event.target.value }))}
                  placeholder="Enter retailer name"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Product
                <select
                  value={editForm.product_id}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, product_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select product</option>
                  {productOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Purchased Qty
                <input
                  type="number"
                  value={editForm.purchased_qty}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, purchased_qty: event.target.value }))}
                  placeholder="Enter purchased qty"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Scheme
                <select
                  value={editForm.scheme_id}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, scheme_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select scheme</option>
                  {schemeOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Scheme Qty
                <input
                  type="number"
                  value={editForm.scheme_qty}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, scheme_qty: event.target.value }))}
                  placeholder="Enter scheme qty"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                Invoice Date
                <input
                  type="date"
                  value={editForm.invoice_date}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, invoice_date: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
            </div>
            {editError ? <p className="mt-3 text-sm font-medium text-rose-600">{editError}</p> : null}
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
          <div className="w-full max-w-lg rounded-[1.75rem] border border-rose-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">Delete secondary supply</p>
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
                {deleteTarget ? deleteTarget.retailer_name : 'this secondary supply row'}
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
                {deleteLoading ? 'Deleting...' : 'Delete secondary supply'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default SecondarySupply
