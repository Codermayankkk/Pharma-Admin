import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../../store/configStore'
import { base_url, endpoints } from '../../../store/constants'
import { AxiosService } from '../../../store/service'
import { uploadWalletFile } from '../../../store/slices/walletSlice'
import {
  createWalletEntry,
  fetchWalletEntriesList,
} from '../../../store/slices/walletEntriesSlice'
import ReusableTable from '../../components/ReusableTable'
import SectionHeader from '../../components/SectionHeader'

type WalletRow = {
  id: number
  prescriber_id: number
  prescriber_name: string
  commission_amount: string
  upload_date: string
}

type PrescriberOption = {
  id: number
  name: string
}

const columns: ColumnDef<WalletRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'prescriber_id', header: 'Prescriber ID' },
  { accessorKey: 'prescriber_name', header: 'Prescriber Name' },
  { accessorKey: 'commission_amount', header: 'Commission Amount' },
  { accessorKey: 'upload_date', header: 'Upload Date' },
]

function Wallet() {
  const dispatch = useDispatch<AppDispatch>()
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)
  const { items, isLoading, error: listError } = useSelector(
    (state: RootState) => state.walletEntriesSlice,
  )
  const { isUploading, error, message } = useSelector((state: RootState) => state.walletSlice)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [prescriberOptions, setPrescriberOptions] = useState<PrescriberOption[]>([])
  const [prescriberLoading, setPrescriberLoading] = useState(false)
  const [prescriberError, setPrescriberError] = useState('')
  const [createForm, setCreateForm] = useState({
    prescriber_id: '',
    commission_amount: '',
    upload_date: '',
  })

  useEffect(() => {
    dispatch(fetchWalletEntriesList())
  }, [dispatch])

  useEffect(() => {
    const loadPrescriberOptions = async () => {
      setPrescriberLoading(true)
      setPrescriberError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: `${endpoints.dropdown('users')}?role=prescriber`,
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as { data?: PrescriberOption[] } | PrescriberOption[]
        setPrescriberOptions(
          Array.isArray(responseData) ? responseData : responseData.data ?? [],
        )
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to fetch prescriber dropdown'
        setPrescriberError(message)
      } finally {
        setPrescriberLoading(false)
      }
    }

    loadPrescriberOptions()
  }, [accessToken])

  const handleUpload = async () => {
    if (!selectedFile) return

    const result = await dispatch(uploadWalletFile(selectedFile))
    if (uploadWalletFile.fulfilled.match(result)) {
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleOpenCreate = () => {
    setCreateForm({
      prescriber_id: '',
      commission_amount: '',
      upload_date: '',
    })
    setCreateError('')
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (!createForm.prescriber_id || !createForm.commission_amount || !createForm.upload_date) {
      setCreateError('Prescriber, commission amount and upload date are required')
      return
    }

    setCreateLoading(true)
    setCreateError('')

    const result = await dispatch(
      createWalletEntry({
        prescriber_id: Number(createForm.prescriber_id),
        commission_amount: Number(createForm.commission_amount),
        upload_date: createForm.upload_date,
      }),
    )

    if (createWalletEntry.fulfilled.match(result)) {
      setCreateOpen(false)
      dispatch(fetchWalletEntriesList())
    } else {
      setCreateError((result.payload as string) ?? 'Failed to create wallet entry')
    }

    setCreateLoading(false)
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            eyebrow="wallet"
            title="Wallet management screen"
            description="Bulk upload CSV files and review the wallet data below."
          />
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="self-start shrink-0 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 lg:self-auto"
        >
          Add wallet entry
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
        emptyState={isLoading ? 'Loading wallet data...' : 'No wallet records found.'}
      />

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                  Add wallet entry
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">Create wallet entry</h3>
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
                Prescriber
                <select
                  value={createForm.prescriber_id}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, prescriber_id: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Select prescriber</option>
                  {prescriberLoading ? (
                    <option value="" disabled>
                      Loading prescribers...
                    </option>
                  ) : null}
                  {prescriberOptions.map((prescriber) => (
                    <option key={prescriber.id} value={prescriber.id}>
                      {prescriber.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Commission Amount
                <input
                  type="number"
                  value={createForm.commission_amount}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, commission_amount: event.target.value }))
                  }
                  placeholder="Enter commission amount"
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                Upload Date
                <input
                  type="date"
                  value={createForm.upload_date}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, upload_date: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
            </div>
            {prescriberError ? (
              <p className="mt-3 text-sm font-medium text-rose-600">{prescriberError}</p>
            ) : null}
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
                {createLoading ? 'Saving...' : 'Add wallet entry'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Wallet
