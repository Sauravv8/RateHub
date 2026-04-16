import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import { storesApi } from '../../api/stores.api';

export default function StoresPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['stores', page, limit, sortBy, sortOrder, search],
    queryFn: () => storesApi.getStores({ page, limit, sortBy, sortOrder, search }),
  });

  const rateMutation = useMutation({
    mutationFn: ({ storeId, value }: { storeId: string; value: number }) =>
      storesApi.rateStore(storeId, value),
    onSuccess: (_, { value }) => {
      toast.success(`Rated ${value} star${value !== 1 ? 's' : ''}!`);
      qc.invalidateQueries({ queryKey: ['stores'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message ?? 'Rating failed'),
  });

  const handleSort = (key: string, order: 'ASC' | 'DESC') => {
    setSortBy(key);
    setSortOrder(order);
    setPage(1);
  };

  const stores: any[] = data?.data?.data?.items ?? [];
  const meta = data?.data?.data ?? { total: 0, totalPages: 1 };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'avgRating',
      label: 'Avg Rating',
      sortable: false,
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <StarRating value={Math.round(row.avgRating)} readonly size="sm" />
          <span className="text-slate-400 text-xs">
            {Number(row.avgRating).toFixed(1)} ({row.ratingCount})
          </span>
        </div>
      ),
    },
    {
      key: 'myRating',
      label: 'My Rating',
      sortable: false,
      render: (row: any) => (
        <StarRating
          value={row.myRating ?? 0}
          size="sm"
          onChange={(val) => rateMutation.mutate({ storeId: row.id, value: val })}
        />
      ),
    },
  ];

  return (
    <Layout title="Browse Stores">
      {/* Search */}
      <div className="flex gap-3 mb-5">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1); } }}
          placeholder="Search stores by name, email or address…"
          className="input flex-1"
          id="stores-search"
        />
        <button
          id="stores-search-btn"
          onClick={() => { setSearch(searchInput); setPage(1); }}
          className="btn-primary px-5"
        >
          Search
        </button>
        {search && (
          <button
            onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
            className="btn-secondary"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (
        <>
          <SortableTable
            columns={columns}
            data={stores}
            onSort={handleSort}
            sortBy={sortBy}
            sortOrder={sortOrder}
            emptyMessage="No stores found"
          />
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(l) => { setLimit(l); setPage(1); }}
          />
        </>
      )}
    </Layout>
  );
}
