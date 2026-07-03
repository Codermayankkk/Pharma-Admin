import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import { base_url, endpoints } from '../../../store/constants'
import { AxiosService } from '../../../store/service'
import {
  createProduct,
  deleteProduct,
  fetchProductById,
  fetchProductsList,
  restoreProduct,
  updateProduct,
} from '../../../store/slices/productSlice'
import ReusableTable, { type TableAction } from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type ProductRow = {
  id: number
  name: string
  packing: string
  pts: string
  ptr: string
  mrp: string
  owner_id: number
  is_active: boolean
}

type OwnerOption = {
  id: number
  name: string
}

type OwnerRole = 'product_owner' | 'prescriber'

const columns: ColumnDef<ProductRow>[] = [
  { accessorKey: 'name', header: 'Product Name' },
  { accessorKey: 'pts', header: 'PTS' },
  { accessorKey: 'ptr', header: 'PTR' },
  { accessorKey: 'mrp', header: 'MRP' },
]

function Product() {
  const dispatch = useDispatch<AppDispatch>()
  const { items, isLoading, error } = useSelector((state: RootState) => state.productSlice)
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createRole, setCreateRole] = useState<OwnerRole | ''>('')
  const [ownerOptions, setOwnerOptions] = useState<OwnerOption[]>([])
  const [ownerLoading, setOwnerLoading] = useState(false)
  const [ownerError, setOwnerError] = useState('')
  const [createForm, setCreateForm] = useState({
    name: '',
    packing: '',
    pts: '',
    ptr: '',
    mrp: '',
    owner_id: '',
  })
  const [editOpen, setEditOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [editTarget, setEditTarget] = useState<ProductRow | null>(null)
  const [editRole, setEditRole] = useState<OwnerRole | ''>('')
  const [editForm, setEditForm] = useState({
    name: '',
    packing: '',
    pts: '',
    ptr: '',
    mrp: '',
    owner_id: '',
  })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null)

  useEffect(() => {
    dispatch(fetchProductsList())
  }, [dispatch])

  useEffect(() => {
    const loadOwnerOptions = async () => {
      if (!createRole) {
        setOwnerOptions([])
        return
      }

      setOwnerLoading(true)
      setOwnerError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: `${endpoints.dropdown('users')}?role=${createRole}`,
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as { data?: OwnerOption[] } | OwnerOption[]
        setOwnerOptions(Array.isArray(responseData) ? responseData : responseData.data ?? [])
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to fetch owner dropdown'
        setOwnerError(message)
      } finally {
        setOwnerLoading(false)
      }
    }

    loadOwnerOptions()
  }, [accessToken, createRole])

  useEffect(() => {
    const loadEditOwnerOptions = async () => {
      if (!editRole) {
        setOwnerOptions([])
        return
      }

      setOwnerLoading(true)
      setOwnerError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: `${endpoints.dropdown('users')}?role=${editRole}`,
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as { data?: OwnerOption[] } | OwnerOption[]
        setOwnerOptions(Array.isArray(responseData) ? responseData : responseData.data ?? [])
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to fetch owner dropdown'
        setOwnerError(message)
      } finally {
        setOwnerLoading(false)
      }
    }

    loadEditOwnerOptions()
  }, [accessToken, editRole])

  const handleShowDetails = async (id: number) => {
    setDetailsOpen(true)
    setDetailsLoading(true)
    setDetailsError('')

    const result = await dispatch(fetchProductById(id))
    if (fetchProductById.fulfilled.match(result)) {
      setSelectedProduct(result.payload)
    } else {
      setSelectedProduct(null)
      setDetailsError((result.payload as string) ?? 'Failed to fetch product details')
    }

    setDetailsLoading(false)
  }

  const handleOpenCreate = () => {
    setCreateForm({
      name: '',
      packing: '',
      pts: '',
      ptr: '',
      mrp: '',
      owner_id: '',
    })
    setCreateRole('')
    setCreateError('')
    setOwnerOptions([])
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (!createForm.name.trim() || !createForm.packing.trim() || !createForm.owner_id.trim()) {
      setCreateError('Name, packing and owner are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createProduct({
        name: createForm.name.trim(),
        packing: createForm.packing.trim(),
        pts: Number(createForm.pts),
        ptr: Number(createForm.ptr),
        mrp: Number(createForm.mrp),
        owner_id: Number(createForm.owner_id),
      }),
    )

    if (createProduct.fulfilled.match(result)) {
      setCreateOpen(false)
      dispatch(fetchProductsList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create product')
    }

    setCreateLoading(false)
  }

  const handleOpenEdit = (row: ProductRow) => {
    setEditTarget(row)
    setEditForm({
      name: row.name,
      packing: row.packing,
      pts: row.pts,
      ptr: row.ptr,
      mrp: row.mrp,
      owner_id: String(row.owner_id),
    })
    setEditRole('')
    setEditError('')
    setOwnerOptions([])
    setEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editTarget) return

    if (!editForm.name.trim() || !editForm.packing.trim() || !editForm.owner_id.trim()) {
      setEditError('Name, packing and owner are required')
      return
    }

    setEditLoading(true)
    setEditError('')

    const result = await dispatch(
      updateProduct({
        id: editTarget.id,
        name: editForm.name.trim(),
        packing: editForm.packing.trim(),
        pts: editForm.pts.trim(),
        ptr: editForm.ptr.trim(),
        mrp: editForm.mrp.trim(),
        owner_id: Number(editForm.owner_id),
      }),
    )

    if (updateProduct.fulfilled.match(result)) {
      setEditOpen(false)
      setEditTarget(null)
      dispatch(fetchProductsList())
    } else {
      setEditError((result.payload as string) ?? 'Failed to update product')
    }

    setEditLoading(false)
  }

  const handleOpenDelete = (row: ProductRow) => {
    setDeleteTarget(row)
    setDeleteError('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteProduct(deleteTarget.id))
    if (deleteProduct.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchProductsList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete product')
    }

    setDeleteLoading(false)
  }

  const handleRestore = async (id: number) => {
    const result = await dispatch(restoreProduct(id))
    if (restoreProduct.fulfilled.match(result)) {
      dispatch(fetchProductsList())
    }
  }

  const productActions: TableAction<ProductRow>[] = [
    { label: 'Show details', icon: 'view', onClick: (row) => void handleShowDetails(row.id) },
    { label: 'Update details', icon: 'edit', onClick: (row) => void handleOpenEdit(row) },
    { label: 'Delete', icon: 'delete', onClick: (row) => void handleOpenDelete(row) },
    { label: 'Restore', icon: 'restore', onClick: (row) => void handleRestore(row.id) },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="Product"
            title="Product master screen"
            description="Review live product rows from the API in a reusable table."
          />
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add product
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Product list</h2>
        {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
        <ReusableTable
          columns={columns}
          data={items}
          actions={productActions}
          emptyState={isLoading ? 'Loading products data...' : 'No products records found.'}
        />
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Add product
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create product</h3>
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
                ['name', 'Name', 'Name'],
                ['packing', 'Packing', 'Packing'],
                ['pts', 'PTS', 'PTS'],
                ['ptr', 'PTR', 'PTR'],
                ['mrp', 'MRP', 'MRP'],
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
              <label className="block text-sm font-medium text-slate-700">
                Role
                <select
                  value={createRole}
                  onChange={(event) => {
                    const value = event.target.value as OwnerRole | ''
                    setCreateRole(value)
                    setCreateForm((prev) => ({ ...prev, owner_id: '' }))
                    setOwnerOptions([])
                  }}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select role</option>
                  <option value="product_owner">Product Owner</option>
                  <option value="prescriber">Prescriber</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Owner
                <select
                  value={createForm.owner_id}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, owner_id: event.target.value }))
                  }
                  disabled={!createRole}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-sky-50"
                >
                  <option value="">{createRole ? 'Select owner' : 'Select role first'}</option>
                  {ownerLoading ? (
                    <option value="" disabled>
                      Loading owners...
                    </option>
                  ) : null}
                  {ownerOptions.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {createError ? <p className="mt-3 text-sm font-medium text-rose-600">{createError}</p> : null}
            {ownerError ? <p className="mt-3 text-sm font-medium text-rose-600">{ownerError}</p> : null}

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
                {createLoading ? 'Saving...' : 'Add product'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {detailsOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Product details
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">View product</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailsOpen(false)
                  setSelectedProduct(null)
                  setDetailsError('')
                }}
                className="rounded-full border border-sky-200 px-3 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Close
              </button>
            </div>

            {detailsLoading ? (
              <p className="mt-6 text-sm text-slate-600">Loading product details...</p>
            ) : detailsError ? (
              <p className="mt-6 text-sm font-medium text-rose-600">{detailsError}</p>
            ) : selectedProduct ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ['ID', selectedProduct.id],
                  ['Name', selectedProduct.name],
                  ['Packing', selectedProduct.packing],
                  ['PTS', selectedProduct.pts],
                  ['PTR', selectedProduct.ptr],
                  ['MRP', selectedProduct.mrp],
                  ['Owner ID', selectedProduct.owner_id],
                  ['Status', selectedProduct.is_active ? 'Active' : 'Inactive'],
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
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Update product
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Edit product</h3>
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
                Name
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="Enter Name"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Packing
                <input
                  type="text"
                  value={editForm.packing}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, packing: event.target.value }))
                  }
                  placeholder="Enter Packing"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                PTS
                <input
                  type="text"
                  value={editForm.pts}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, pts: event.target.value }))}
                  placeholder="Enter PTS"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                PTR
                <input
                  type="text"
                  value={editForm.ptr}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, ptr: event.target.value }))}
                  placeholder="Enter PTR"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                MRP
                <input
                  type="text"
                  value={editForm.mrp}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, mrp: event.target.value }))}
                  placeholder="Enter MRP"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Role
                <select
                  value={editRole}
                  onChange={(event) => {
                    const value = event.target.value as OwnerRole | ''
                    setEditRole(value)
                    setEditForm((prev) => ({ ...prev, owner_id: '' }))
                    setOwnerOptions([])
                  }}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select role</option>
                  <option value="product_owner">Product Owner</option>
                  <option value="prescriber">Prescriber</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Owner
                <select
                  value={editForm.owner_id}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, owner_id: event.target.value }))
                  }
                  disabled={!editRole}
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-sky-50"
                >
                  <option value="">{editRole ? 'Select owner' : 'Select role first'}</option>
                  {ownerLoading ? (
                    <option value="" disabled>
                      Loading owners...
                    </option>
                  ) : null}
                  {ownerOptions.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name}
                    </option>
                  ))}
                </select>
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
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">
                  Delete product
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
                {deleteTarget ? deleteTarget.name : 'this product'}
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
                {deleteLoading ? 'Deleting...' : 'Delete product'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Product
