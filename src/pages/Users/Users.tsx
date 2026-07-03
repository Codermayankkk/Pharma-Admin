import type { ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import { base_url, endpoints } from '../../../store/constants'
import { AxiosService } from '../../../store/service'
import {
  createUser,
  deleteUser,
  fetchUserById,
  fetchUsersList,
  restoreUser,
  updateUser,
  type UserItem,
} from '../../../store/slices/usersSlice'
import ReusableTable, { type TableAction } from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type UserRow = UserItem & {
  city: string | null
  state: string | null
  pincode: string | null
  country: string | null
}

type HqOption = {
  id: number
  name: string
}

const normalizeUserRow = (user: UserItem): UserRow => ({
  ...user,
  city: (user as UserRow).city ?? null,
  state: (user as UserRow).state ?? null,
  pincode: (user as UserRow).pincode ?? null,
  country: (user as UserRow).country ?? null,
})

const columns: ColumnDef<UserRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'first_name', header: 'First Name' },
  { accessorKey: 'last_name', header: 'Last Name' },
  { accessorKey: 'phone', header: 'Mobile Number' },
  { accessorKey: 'email', header: 'Email', cell: ({ row }) => row.original.email ?? '-' },
]

function Users() {
  const dispatch = useDispatch<AppDispatch>()
  const { items, isLoading, error } = useSelector((state: RootState) => state.usersSlice)
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)

  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [editTarget, setEditTarget] = useState<UserRow | null>(null)
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    role: '',
    address: '',
    bank_details: '',
    pincode: '',
    hq_id: '',
  })

  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createForm, setCreateForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    role: '',
    address: '',
    bank_details: '',
    pincode: '',
    hq_id: '',
  })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null)
  const [hqOptions, setHqOptions] = useState<HqOption[]>([])
  const [hqLoading, setHqLoading] = useState(false)
  const [hqError, setHqError] = useState('')

  useEffect(() => {
    dispatch(fetchUsersList())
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

    const result = await dispatch(fetchUserById(id))
    if (fetchUserById.fulfilled.match(result)) {
      setSelectedUser(normalizeUserRow(result.payload))
    } else {
      setSelectedUser(null)
      setDetailsError((result.payload as string) ?? 'Failed to fetch user details')
    }

    setDetailsLoading(false)
  }

  const handleOpenEdit = (row: UserRow) => {
    setEditTarget(row)
    setEditForm({
      first_name: row.first_name,
      last_name: row.last_name,
      phone: row.phone,
      email: row.email ?? '',
      role: row.role,
      address: row.address ?? '',
      bank_details: row.bank_details ?? '',
      pincode: row.pincode ?? '',
      hq_id: row.hq_id ? String(row.hq_id) : '',
    })
    setEditError('')
    setEditOpen(true)
  }

  const handleCreate = async () => {
    if (
      !createForm.first_name.trim() ||
      !createForm.last_name.trim() ||
      !createForm.phone.trim() ||
      !createForm.hq_id.trim()
    ) {
      setCreateError('First name, last name, phone and HQ are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createUser({
        first_name: createForm.first_name.trim(),
        last_name: createForm.last_name.trim(),
        phone: createForm.phone.trim(),
        email: createForm.email.trim(),
        role: createForm.role.trim(),
        address: createForm.address.trim(),
        bank_details: createForm.bank_details.trim(),
        pincode: createForm.pincode.trim(),
        hq_id: Number(createForm.hq_id),
      }),
    )

    if (createUser.fulfilled.match(result)) {
      setCreateOpen(false)
      setCreateForm({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        role: '',
        address: '',
        bank_details: '',
        pincode: '',
        hq_id: '',
      })
      dispatch(fetchUsersList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create user')
    }

    setCreateLoading(false)
  }

  const handleUpdate = async () => {
    if (!editTarget) return

    if (
      !editForm.first_name.trim() ||
      !editForm.last_name.trim() ||
      !editForm.phone.trim() ||
      !editForm.hq_id.trim()
    ) {
      setEditError('First name, last name, phone and HQ are required')
      return
    }

    setEditLoading(true)
    setEditError('')

    const result = await dispatch(
      updateUser({
        id: editTarget.id,
        first_name: editForm.first_name.trim(),
        last_name: editForm.last_name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim() || null,
        role: editForm.role.trim(),
        address: editForm.address.trim(),
        bank_details: editForm.bank_details.trim() || null,
        pincode: editForm.pincode.trim() || null,
        hq_id: editForm.hq_id.trim() ? Number(editForm.hq_id) : null,
      }),
    )

    if (updateUser.fulfilled.match(result)) {
      setEditOpen(false)
      setEditTarget(null)
      dispatch(fetchUsersList())
    } else {
      setEditError((result.payload as string) ?? 'Failed to update user')
    }

    setEditLoading(false)
  }

  const handleOpenDelete = (row: UserRow) => {
    setDeleteTarget(row)
    setDeleteError('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setDeleteLoading(true)
    setDeleteError('')

    const result = await dispatch(deleteUser(deleteTarget.id))

    if (deleteUser.fulfilled.match(result)) {
      setDeleteOpen(false)
      setDeleteTarget(null)
      dispatch(fetchUsersList())
    } else {
      setDeleteError((result.payload as string) ?? 'Failed to delete user')
    }

    setDeleteLoading(false)
  }

  const handleRestore = async (id: number) => {
    const result = await dispatch(restoreUser(id))
    if (restoreUser.fulfilled.match(result)) {
      dispatch(fetchUsersList())
    }
  }

  const actions: TableAction<UserRow>[] = [
    { label: 'Show details', icon: 'view', onClick: (row) => void handleShowDetails(row.id) },
    { label: 'Update details', icon: 'edit', onClick: (row) => void handleOpenEdit(row) },
    { label: 'Delete', icon: 'delete', onClick: (row) => void handleOpenDelete(row) },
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

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="Users"
            title="Users management screen"
            description="Add and review user roles with a simple reusable table."
          />
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add user
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Users list</h2>
        {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
        <div className="overflow-x-auto">
        <ReusableTable
          columns={columns}
          data={items.map(normalizeUserRow)}
          actions={actions}
          emptyState={isLoading ? 'Loading users data...' : 'No users records found.'}
        />
        </div>
      </div>

      {detailsOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  User details
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">View user</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailsOpen(false)
                  setSelectedUser(null)
                  setDetailsError('')
                }}
                className="rounded-full border border-sky-200 px-3 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                Close
              </button>
            </div>

            {detailsLoading ? (
              <p className="mt-6 text-sm text-slate-600">Loading user details...</p>
            ) : detailsError ? (
              <p className="mt-6 text-sm font-medium text-rose-600">{detailsError}</p>
            ) : selectedUser ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ['ID', selectedUser.id],
                  ['First Name', selectedUser.first_name],
                  ['Last Name', selectedUser.last_name],
                  ['Phone', selectedUser.phone],
                  ['Email', selectedUser.email ?? '-'],
                  ['Role', selectedUser.role],
                  ['Address', selectedUser.address ?? '-'],
                  ['City', selectedUser.city ?? '-'],
                  ['State', selectedUser.state ?? '-'],
                  ['Pincode', selectedUser.pincode ?? '-'],
                  ['Country', selectedUser.country ?? '-'],
                  ['Bank Details', selectedUser.bank_details ?? '-'],
                  ['HQ ID', selectedUser.hq_id ?? '-'],
                  ['Status', selectedUser.is_active ? 'Active' : 'Inactive'],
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

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Add user
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create user</h3>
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
              {renderField('first_name', 'First Name', 'First Name')}
              {renderField('last_name', 'Last Name', 'Last Name')}
              {renderField('phone', 'Phone', 'Phone')}
              {renderField('email', 'Email', 'Email')}
              {renderField('role', 'Role', 'Role')}
              {renderField('address', 'Address', 'Address')}
              {renderField('bank_details', 'Bank Details', 'Bank Details')}
              {renderField('pincode', 'Pincode', 'Pincode')}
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
                {createLoading ? 'Saving...' : 'Add user'}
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
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Update user
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Edit user</h3>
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
                ['first_name', 'First Name', 'First Name'],
                ['last_name', 'Last Name', 'Last Name'],
                ['phone', 'Phone', 'Phone'],
                ['email', 'Email', 'Email'],
                ['role', 'Role', 'Role'],
                ['address', 'Address', 'Address'],
                ['bank_details', 'Bank Details', 'Bank Details'],
                ['pincode', 'Pincode', 'Pincode'],
              ].map(([key, label, placeholder]) => (
                <label key={key} className="block text-sm font-medium text-slate-700">
                  {label}
                  <input
                    type="text"
                    value={editForm[key as keyof typeof editForm]}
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
          <div className="w-full max-w-lg rounded-[1.75rem] border border-rose-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">
                  Delete user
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
                {deleteTarget ? `${deleteTarget.first_name} ${deleteTarget.last_name}` : 'this user'}
              </span>
              ? This action will deactivate the user.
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
                {deleteLoading ? 'Deleting...' : 'Delete user'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Users
