import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { FaEdit, FaEye, FaRedo, FaTrash } from 'react-icons/fa'

export type TableAction<T> = {
  label: string
  icon: 'view' | 'edit' | 'delete' | 'restore'
  onClick: (row: T) => void
}

type ReusableTableProps<T extends object> = {
  data: T[]
  columns: ColumnDef<T, unknown>[]
  actions?: TableAction<T>[]
  emptyState?: string
}

const actionIconMap = {
  view: FaEye,
  edit: FaEdit,
  delete: FaTrash,
  restore: FaRedo,
}

function ReusableTable<T extends object>({
  data,
  columns,
  actions,
  emptyState = 'No records found.',
}: ReusableTableProps<T>) {
  const actionColumn: ColumnDef<T> | null =
    actions && actions.length > 0
      ? {
          id: 'actions',
          header: 'Action',
          cell: ({ row }) => (
            <div className="flex flex-nowrap items-center gap-2 whitespace-nowrap">
              {actions.map((action) => {
                const Icon = actionIconMap[action.icon]
                const isDelete = action.icon === 'delete'
                const isRestore = action.icon === 'restore'

                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => action.onClick(row.original)}
                    title={action.label}
                    aria-label={action.label}
                    className={[
                      'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition',
                      isDelete
                        ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                        : isRestore
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-sky-50 text-sky-700 hover:bg-sky-100',
                    ].join(' ')}
                  >
                    <Icon />
                  </button>
                )
              })}
            </div>
          ),
        }
      : null

  // TanStack Table returns functions that the React Compiler cannot memoize safely.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: actionColumn ? [...columns, actionColumn] : columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-sky-100 bg-white shadow-sm shadow-sky-100/60">
      <table className="w-full table-fixed border-collapse text-left">
        <thead className="bg-sky-50/80">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="whitespace-normal break-words border-b border-sky-100 px-4 py-4 text-sm font-semibold text-slate-700 sm:px-5"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-sky-50 last:border-b-0">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="whitespace-normal break-words px-4 py-4 text-sm text-slate-700 sm:px-5"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                className="px-5 py-10 text-center text-sm text-slate-500"
                colSpan={columns.length + (actionColumn ? 1 : 0)}
              >
                {emptyState}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default ReusableTable
