import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/admin.api';

export default function AdminStoresPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminStores', page, limit, sortBy, sortOrder, search],
    queryFn: () => adminApi.getStores({ page, limit, sortBy, sortOrder, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteStore(id),
    onSuccess: () => {
      toast.success('Store deactivated');
      qc.invalidateQueries({ queryKey: ['adminStores'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message ?? 'Failed'),
  });

  const stores: any[] = data?.data?.data?.items ?? [];
  const meta = data?.data?.data ?? { total: 0, totalPages: 1 };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (row: any) => <span className="truncate max-w-[200px] block">{row.address || '—'}</span> },
    {
      key: 'owner',
      label: 'Owner',
      sortable: false,
      render: (row: any) => <span className="text-slate-400">{row.owner?.name ?? '—'}</span>,
    },
    {
      key: 'avgRating',
      label: 'Avg Rating',
      sortable: false,
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <StarRating value={Math.round(row.avgRating)} readonly size="sm" />
          <span className="text-xs text-slate-400">{Number(row.avgRating).toFixed(1)} ({row.ratingCount})</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (row: any) => (
        <div className="flex gap-2">
          <button
            id={`view-store-${row.id}`}
            onClick={() => navigate(`/admin/stores/${row.id}`)}
            className="text-xs px-3 py-1.5 rounded-lg bg-brand-600/20 text-brand-300 hover:bg-brand-600/30 border border-brand-600/20 transition-colors"
          >
            View
          </button>
          <button
            id={`delete-store-${row.id}`}
            onClick={() => { if (window.confirm('Deactivate this store?')) deleteMutation.mutate(row.id); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
          >
            Deactivate
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout title="Stores">
      <div className="flex flex-col sm:flex-row gap-3 mb-5 justify-between items-start sm:items-center">
        <div className="flex gap-3 flex-1">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1); } }}
            placeholder="Search by name, email or address…"
            className="input"
            id="stores-admin-search"
          />
          <button id="stores-admin-search-btn" onClick={() => { setSearch(searchInput); setPage(1); }} className="btn-primary shrink-0">Search</button>
          {search && <button onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }} className="btn-secondary shrink-0">Clear</button>}
        </div>
        <button id="add-store-btn" onClick={() => navigate('/admin/stores/new')} className="btn-primary shrink-0">
          + Add Store
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : (
        <>
          <SortableTable columns={columns} data={stores} onSort={(k, o) => { setSortBy(k); setSortOrder(o); setPage(1); }} sortBy={sortBy} sortOrder={sortOrder} emptyMessage="No stores found" />
          <Pagination page={page} totalPages={meta.totalPages} total={meta.total} limit={limit} onPageChange={setPage} onLimitChange={(l) => { setLimit(l); setPage(1); }} />
        </>
      )}
    </Layout>
  );
}
