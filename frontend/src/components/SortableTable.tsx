import { useState } from 'react';

interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (key: string, order: 'ASC' | 'DESC') => void;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  emptyMessage?: string;
}

function SortIcon({ column, sortBy, sortOrder }: { column: string; sortBy?: string; sortOrder?: string }) {
  const active = sortBy === column;
  return (
    <span className="inline-flex flex-col ml-1.5 opacity-60">
      <svg
        className={`w-2.5 h-2.5 -mb-0.5 transition-opacity ${active && sortOrder === 'ASC' ? 'opacity-100 text-brand-400' : ''}`}
        viewBox="0 0 10 6" fill="currentColor"
      >
        <path d="M5 0L10 6H0L5 0Z" />
      </svg>
      <svg
        className={`w-2.5 h-2.5 -mt-0.5 transition-opacity ${active && sortOrder === 'DESC' ? 'opacity-100 text-brand-400' : ''}`}
        viewBox="0 0 10 6" fill="currentColor"
      >
        <path d="M5 6L0 0H10L5 6Z" />
      </svg>
    </span>
  );
}

export default function SortableTable<T extends Record<string, unknown>>({
  columns,
  data,
  onSort,
  sortBy,
  sortOrder,
  emptyMessage = 'No data found',
}: Props<T>) {
  const handleSort = (key: string, sortable?: boolean) => {
    if (!sortable || !onSort) return;
    const newOrder = sortBy === key && sortOrder === 'ASC' ? 'DESC' : 'ASC';
    onSort(key, newOrder);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full">
        <thead className="bg-slate-900/80">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`table-th ${col.sortable ? 'cursor-pointer hover:text-brand-300' : 'cursor-default'}`}
                onClick={() => handleSort(col.key, col.sortable)}
              >
                <span className="inline-flex items-center">
                  {col.label}
                  {col.sortable && (
                    <SortIcon column={col.key} sortBy={sortBy} sortOrder={sortOrder} />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-12 text-slate-500 text-sm">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={i} className="table-tr">
                {columns.map((col) => (
                  <td key={col.key} className="table-td">
                    {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
