import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import { base_url, endpoints } from '../../../store/constants'
import { AxiosService } from '../../../store/service'
import {
  createScheme,
  deleteScheme,
  fetchSchemesList,
  restoreScheme,
} from '../../../store/slices/schemeSlice'
import ReusableTable, { type TableAction } from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type SchemeRow = {
  id: number
  name: string
  scheme_type: string
  commission_percent: string
  discount_percent: string
  product_id: number
  is_active: boolean
}

type ProductOption = {
  id: number
  name: string
}

const columns: ColumnDef<SchemeRow>[] = [
  { accessorKey: 'name', header: 'Scheme Name' },
  { accessorKey: 'scheme_type', header: 'Type' },
  { accessorKey: 'commission_percent', header: 'Commission %' },
  { accessorKey: 'discount_percent', header: 'Discount %' },
]

function Scheme() {
  const dispatch = useDispatch<AppDispatch>()
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)
  const { items, isLoading, error } = useSelector((state: RootState) => state.schemeSlice)
  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [productOptions, setProductOptions] = useState<ProductOption[]>([])
  const [productLoading, setProductLoading] = useState(false)
  const [productError, setProductError] = useState('')
  const [createForm, setCreateForm] = useState({
    name: '',
    scheme_type: '',
    commission_percent: '',
    discount_percent: '',
    product_id: '',
  })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<SchemeRow | null>(null)

  useEffect(() => {
    dispatch(fetchSchemesList())
  }, [dispatch])

  useEffect(() => {
    const loadProductOptions = async () => {
      setProductLoading(true)
      setProductError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: endpoints.dropdown('products'),
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as { data?: ProductOption[] } | ProductOption[]
        setProductOptions(Array.isArray(responseData) ? responseData : responseData.data ?? [])
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to fetch product dropdown'
        setProductError(message)
      } finally {
        setProductLoading(false)
      }
    }

    loadProductOptions()
  }, [accessToken])

  const handleOpenCreate = () => {
    setCreateForm({
      name: '',
      scheme_type: '',
      commission_percent: '',
      discount_percent: '',
      product_id: '',
    })
    setCreateError('')
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (
      !createForm.name.trim() ||
      !createForm.scheme_type.trim() ||
      !createForm.product_id.trim()
    ) {
      setCreateError('Name, scheme type and product id are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createScheme({
        name: createForm.name.trim(),
        scheme_type: createForm.scheme_type.trim(),
        commission_percent: Number(createForm.commission_percent),
        discount_percent: Number(createForm.discount_percent),
        product_id: Number(createForm.product_id),
      }),
    )

    if (createScheme.fulfilled.match(result)) {
      setCreateOpen(false)
      dispatch(fetchSchemesList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create scheme')
    }

    setCreateLoading(false)
  }

  const handleOpenDelete = (row: SchemeRow) => {
    setDeleteTarget(row)
    setDeleteError('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteScheme(deleteTarget.id))
    if (deleteScheme.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchSchemesList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete scheme')
    }

    setDeleteLoading(false)
  }

  const handleRestore = async (id: number) => {
    const result = await dispatch(restoreScheme(id))
    if (restoreScheme.fulfilled.match(result)) {
      dispatch(fetchSchemesList())
    }
  }

  const actions: TableAction<SchemeRow>[] = [
    { label: 'Delete', icon: 'delete', onClick: (row) => void handleOpenDelete(row) },
    { label: 'Restore', icon: 'restore', onClick: (row) => void handleRestore(row.id) },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="Scheme"
            title="Scheme management screen"
            description="Review live scheme rows from the API in a reusable table."
          />
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add scheme
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Scheme list</h2>
        {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
        <div className="overflow-x-auto">
          <ReusableTable
            columns={columns}
            data={items}
            actions={actions}
            emptyState={isLoading ? 'Loading schemes data...' : 'No schemes records found.'}
          />
        </div>
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Add scheme
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create scheme</h3>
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
                ['scheme_type', 'Scheme Type', 'Scheme Type'],
                ['commission_percent', 'Commission Percent', 'Commission Percent'],
                ['discount_percent', 'Discount Percent', 'Discount Percent'],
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
                Product
                <select
                  value={createForm.product_id}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, product_id: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select product</option>
                  {productLoading ? (
                    <option value="" disabled>
                      Loading products...
                    </option>
                  ) : null}
                  {productOptions.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {createError ? <p className="mt-3 text-sm font-medium text-rose-600">{createError}</p> : null}
            {productError ? <p className="mt-3 text-sm font-medium text-rose-600">{productError}</p> : null}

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
                {createLoading ? 'Saving...' : 'Add scheme'}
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
                  Delete scheme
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
                {deleteTarget ? deleteTarget.name : 'this scheme'}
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
                {deleteLoading ? 'Deleting...' : 'Delete scheme'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Scheme
