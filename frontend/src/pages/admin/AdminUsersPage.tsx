import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/admin.api';

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminUsers', page, limit, sortBy, sortOrder, search],
    queryFn: () => adminApi.getUsers({ page, limit, sortBy, sortOrder, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => {
      toast.success('User deactivated');
      qc.invalidateQueries({ queryKey: ['adminUsers'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message ?? 'Failed'),
  });

  const users: any[] = data?.data?.data?.items ?? [];
  const meta = data?.data?.data ?? { total: 0, totalPages: 1 };

  const roleBadge = (role: string) => {
    if (role === 'admin') return <span className="badge-admin">Admin</span>;
    if (role === 'store_owner') return <span className="badge-owner">Store Owner</span>;
    return <span className="badge-user">User</span>;
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (row: any) => <span className="truncate max-w-[180px] block">{row.address || '—'}</span> },
    { key: 'role', label: 'Role', sortable: true, render: (row: any) => roleBadge(row.role) },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (row: any) => (
        <div className="flex gap-2">
          <button
            id={`view-user-${row.id}`}
            onClick={() => navigate(`/admin/users/${row.id}`)}
            className="text-xs px-3 py-1.5 rounded-lg bg-brand-600/20 text-brand-300 hover:bg-brand-600/30 border border-brand-600/20 transition-colors"
          >
            View
          </button>
          <button
            id={`delete-user-${row.id}`}
            onClick={() => {
              if (window.confirm('Deactivate this user?')) deleteMutation.mutate(row.id);
            }}
            className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
          >
            Deactivate
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout title="Users">
      <div className="flex flex-col sm:flex-row gap-3 mb-5 justify-between items-start sm:items-center">
        <div className="flex gap-3 flex-1">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1); } }}
            placeholder="Search by name, email or address…"
            className="input"
            id="users-search"
          />
          <button id="users-search-btn" onClick={() => { setSearch(searchInput); setPage(1); }} className="btn-primary shrink-0">Search</button>
          {search && <button onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }} className="btn-secondary shrink-0">Clear</button>}
        </div>
        <button id="add-user-btn" onClick={() => navigate('/admin/users/new')} className="btn-primary shrink-0">
          + Add User
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : (
        <>
          <SortableTable columns={columns} data={users} onSort={(k, o) => { setSortBy(k); setSortOrder(o); setPage(1); }} sortBy={sortBy} sortOrder={sortOrder} emptyMessage="No users found" />
          <Pagination page={page} totalPages={meta.totalPages} total={meta.total} limit={limit} onPageChange={setPage} onLimitChange={(l) => { setLimit(l); setPage(1); }} />
        </>
      )}
    </Layout>
  );
}
