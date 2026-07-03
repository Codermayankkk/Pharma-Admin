import { type ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../store/configStore'
import { base_url, endpoints } from '../../store/constants'
import { AxiosService } from '../../store/service'
import ReusableTable from '../components/ReusableTable'
import SectionHeader from '../components/SectionHeader'

type InventoryRow = {
  product_name: string
  product_id: number
  qty_in: number
  qty_out: number
  current_stock: number
}

type StockiestOption = {
  id: number
  name: string
}

const columns: ColumnDef<InventoryRow>[] = [
  { accessorKey: 'product_id', header: 'Product ID' },
  { accessorKey: 'product_name', header: 'Product Name' },
  { accessorKey: 'qty_in', header: 'Qty In' },
  { accessorKey: 'qty_out', header: 'Qty Out' },
  { accessorKey: 'current_stock', header: 'Current Stock' },
]

function Inventory() {
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)
  const [stockiestOptions, setStockiestOptions] = useState<StockiestOption[]>([])
  const [stockiestLoading, setStockiestLoading] = useState(false)
  const [stockiestError, setStockiestError] = useState('')
  const [selectedStockiestId, setSelectedStockiestId] = useState('')
  const [showAllStockiest, setShowAllStockiest] = useState(false)
  const [selectedStockiestName, setSelectedStockiestName] = useState('')
  const [items, setItems] = useState<InventoryRow[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStockiestOptions = async () => {
      setStockiestLoading(true)
      setStockiestError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: endpoints.dropdown('stockiests'),
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as { data?: StockiestOption[] } | StockiestOption[]
        setStockiestOptions(Array.isArray(responseData) ? responseData : responseData.data ?? [])
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load stockiest dropdown'
        setStockiestError(message)
      } finally {
        setStockiestLoading(false)
      }
    }

    loadStockiestOptions()
  }, [accessToken])

  useEffect(() => {
    const loadInventory = async () => {
      if (!selectedStockiestId) {
        setItems([])
        setError('')
        setSelectedStockiestName('')
        return
      }

      setIsLoading(true)
      setError('')

      try {
        const response = await AxiosService({
          method: 'get',
          base_url,
          endPoint: endpoints.inventory(selectedStockiestId),
          isAuth: true,
          accessToken,
        })

        const responseData = response.data as
          | {
              data?: {
                stockiest_id?: number
                stockiest_name?: string
                items?: InventoryRow[]
              }
            }
          | { stockiest_id?: number; stockiest_name?: string; items?: InventoryRow[] }

        const dataBlock = ('data' in responseData ? responseData.data : responseData) as
          | {
              stockiest_id?: number
              stockiest_name?: string
              items?: InventoryRow[]
            }
          | undefined

        setItems(dataBlock?.items ?? [])
        setSelectedStockiestName(dataBlock?.stockiest_name ?? '')
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to fetch inventory data'
        setError(message)
        setItems([])
        setSelectedStockiestName('')
      } finally {
        setIsLoading(false)
      }
    }

    loadInventory()
  }, [accessToken, selectedStockiestId])

  return (
    <div>
      <SectionHeader
        eyebrow="Inventory"
        title="Inventory management screen"
        description="Select a stockiest first to view live inventory data from the API."
      />

      <div className="mb-6 rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/60 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full max-w-2xl">
            <label className="block text-sm font-medium text-slate-700">
              Stockiest
              <select
                value={selectedStockiestId}
                onChange={(event) => {
                  setShowAllStockiest(false)
                  setSelectedStockiestId(event.target.value)
                }}
                disabled={showAllStockiest}
                className="mt-2 h-11 w-full rounded-xl border border-sky-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">Select stockiest</option>
                {stockiestLoading ? (
                  <option value="" disabled>
                    Loading stockiests...
                  </option>
                ) : null}
                {stockiestOptions.map((stockiest) => (
                  <option key={stockiest.id} value={stockiest.id}>
                    {stockiest.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAllStockiest((prev) => {
                const nextValue = !prev
                if (nextValue) {
                  setSelectedStockiestId('')
                  setSelectedStockiestName('')
                  setItems([])
                  setError('')
                }
                return nextValue
              })
            }}
            className={`inline-flex h-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition ${
              showAllStockiest
                ? 'border-sky-500 bg-sky-500 text-white shadow-sm shadow-sky-200'
                : 'border-sky-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-100'
            }`}
          >
            All
          </button>
        </div>
        {stockiestError ? <p className="mt-3 text-sm font-medium text-rose-600">{stockiestError}</p> : null}
        {showAllStockiest ? (
          <p className="mt-3 text-sm text-slate-500">All stockiest view is enabled.</p>
        ) : null}
      </div>

      {!selectedStockiestId ? (
        <div className="rounded-[1.75rem] border border-sky-100 bg-white p-6 text-sm text-slate-500 shadow-sm shadow-sky-100/60">
          Select a stockiest to load inventory data.
        </div>
      ) : (
        <>
          {selectedStockiestName ? (
            <div className="mb-3 rounded-2xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-sm font-medium text-slate-700">
              Showing inventory for: <span className="font-semibold text-slate-900">{selectedStockiestName}</span>
            </div>
          ) : null}
          {error ? <p className="mb-3 text-sm font-medium text-rose-600">{error}</p> : null}
          <ReusableTable
            columns={columns}
            data={items}
            emptyState={isLoading ? 'Loading inventory data...' : 'No inventory records found.'}
          />
        </>
      )}
    </div>
  )
}

export default Inventory
