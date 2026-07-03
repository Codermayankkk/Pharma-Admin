import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../store/configStore'
import { uploadPrimarySupplyFile } from '../../store/slices/primarySupplySlice'
import {
  createPrimarySupply,
  deletePrimarySupply,
  fetchPrimarySuppliesList,
  updatePrimarySupply,
} from '../../store/slices/primarySuppliesSlice'
import ReusableTable from '../components/ReusableTable'
import SectionHeader from '../components/SectionHeader'
import { AxiosService } from '../../store/service'
import { base_url, endpoints } from '../../store/constants'

type SupplyRow = {
  id: number
  stockiest_id: number
  stockiest_name: string
  product_id: number
  product_name: string
  batch_number: string
  qty_supplied: number
  supply_date: string
}

type DropdownItem = {
  id: number
  name: string
}

const columns: ColumnDef<SupplyRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'stockiest_id', header: 'Stockiest ID' },
  { accessorKey: 'stockiest_name', header: 'Stockiest Name' },
  { accessorKey: 'product_id', header: 'Product ID' },
  { accessorKey: 'product_name', header: 'Product Name' },
  { accessorKey: 'batch_number', header: 'Batch Number' },
  { accessorKey: 'qty_supplied', header: 'Qty Supplied' },
  { accessorKey: 'supply_date', header: 'Supply Date' },
]

function PrimarySupply() {
  const dispatch = useDispatch<AppDispatch>()
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)
  const { items, isLoading, error: listError } = useSelector(
    (state: RootState) => state.primarySuppliesSlice,
  )
  const { isUploading, error, message } = useSelector(
    (state: RootState) => state.primarySupplySlice,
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
  const [dropdownLoading, setDropdownLoading] = useState(false)
  const [dropdownError, setDropdownError] = useState('')
  const [createForm, setCreateForm] = useState({
    stockiest_id: '',
    product_id: '',
    batch_number: '',
    qty_supplied: '',
    supply_date: '',
  })
  const [editForm, setEditForm] = useState({
    stockiest_id: '',
    product_id: '',
    batch_number: '',
    qty_supplied: '',
    supply_date: '',
  })

  useEffect(() => {
    dispatch(fetchPrimarySuppliesList())
  }, [dispatch])

  useEffect(() => {
    const loadDropdowns = async () => {
      setDropdownLoading(true)
      setDropdownError('')

      try {
        const [stockiestResponse, productResponse] = await Promise.all([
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
        ])

        const stockiestData = stockiestResponse.data as { data?: DropdownItem[] } | DropdownItem[]
        const productData = productResponse.data as { data?: DropdownItem[] } | DropdownItem[]

        setStockiestOptions(Array.isArray(stockiestData) ? stockiestData : stockiestData.data ?? [])
        setProductOptions(Array.isArray(productData) ? productData : productData.data ?? [])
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

    const result = await dispatch(uploadPrimarySupplyFile(selectedFile))
    if (uploadPrimarySupplyFile.fulfilled.match(result)) {
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleOpenCreate = () => {
    setCreateForm({
      stockiest_id: '',
      product_id: '',
      batch_number: '',
      qty_supplied: '',
      supply_date: '',
    })
    setCreateError('')
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (
      !createForm.stockiest_id ||
      !createForm.product_id ||
      !createForm.batch_number.trim() ||
      !createForm.qty_supplied ||
      !createForm.supply_date
    ) {
      setCreateError('All fields are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createPrimarySupply({
        stockiest_id: Number(createForm.stockiest_id),
        product_id: Number(createForm.product_id),
        batch_number: createForm.batch_number.trim(),
        qty_supplied: Number(createForm.qty_supplied),
        supply_date: createForm.supply_date,
      }),
    )

    if (createPrimarySupply.fulfilled.match(result)) {
      setCreateOpen(false)
      dispatch(fetchPrimarySuppliesList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create primary supply')
    }

    setCreateLoading(false)
  }

  const handleOpenEdit = (row: SupplyRow) => {
    setEditTarget(row)
    setEditForm({
      stockiest_id: String(row.stockiest_id),
      product_id: String(row.product_id),
      batch_number: row.batch_number,
      qty_supplied: String(row.qty_supplied),
      supply_date: row.supply_date,
    })
    setEditError('')
    setEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editTarget) return

    if (
      !editForm.stockiest_id ||
      !editForm.product_id ||
      !editForm.batch_number.trim() ||
      !editForm.qty_supplied ||
      !editForm.supply_date
    ) {
      setEditError('All fields are required')
      return
    }

    setEditLoading(true)
    setEditError('')

    const result = await dispatch(
      updatePrimarySupply({
        id: editTarget.id,
        stockiest_id: Number(editForm.stockiest_id),
        product_id: Number(editForm.product_id),
        batch_number: editForm.batch_number.trim(),
        qty_supplied: Number(editForm.qty_supplied),
        supply_date: editForm.supply_date,
      }),
    )

    if (updatePrimarySupply.fulfilled.match(result)) {
      setEditOpen(false)
      setEditTarget(null)
      dispatch(fetchPrimarySuppliesList())
    } else {
      setEditError((result.payload as string) ?? 'Failed to update primary supply')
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

    const result = await dispatch(deletePrimarySupply(deleteTarget.id))
    if (deletePrimarySupply.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchPrimarySuppliesList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete primary supply')
    }

    setDeleteLoading(false)
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="PrimarySupply"
            title="Primary supply upload"
            description="Bulk upload CSV files and review the primary supply data below."
          />
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add primary supply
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
      <ReusableTable
        columns={columns}
        data={items}
        actions={[
          { label: 'Update details', icon: 'edit', onClick: (row: SupplyRow) => void handleOpenEdit(row) },
          { label: 'Delete', icon: 'delete', onClick: (row: SupplyRow) => void handleOpenDelete(row) },
        ]}
        emptyState={isLoading ? 'Loading primary supply data...' : 'No primary supply records found.'}
      />

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">Add primary supply</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create primary supply</h3>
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
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Product
                <select
                  value={createForm.product_id}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, product_id: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select product</option>
                  {dropdownLoading ? <option value="">Loading...</option> : null}
                  {productOptions.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Batch Number
                <input
                  type="text"
                  value={createForm.batch_number}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, batch_number: event.target.value }))}
                  placeholder="Enter batch number"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Qty Supplied
                <input
                  type="number"
                  value={createForm.qty_supplied}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, qty_supplied: event.target.value }))}
                  placeholder="Enter qty supplied"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                Supply Date
                <input
                  type="date"
                  value={createForm.supply_date}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, supply_date: event.target.value }))}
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
                {createLoading ? 'Saving...' : 'Add primary supply'}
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
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">Update primary supply</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Edit primary supply</h3>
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
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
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
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Batch Number
                <input
                  type="text"
                  value={editForm.batch_number}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, batch_number: event.target.value }))}
                  placeholder="Enter batch number"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Qty Supplied
                <input
                  type="number"
                  value={editForm.qty_supplied}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, qty_supplied: event.target.value }))}
                  placeholder="Enter qty supplied"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                Supply Date
                <input
                  type="date"
                  value={editForm.supply_date}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, supply_date: event.target.value }))}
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
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">Delete primary supply</p>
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
                {deleteTarget ? deleteTarget.batch_number : 'this primary supply row'}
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
                {deleteLoading ? 'Deleting...' : 'Delete primary supply'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default PrimarySupply
