import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import SortableTable from '../../components/SortableTable';
import { FormSkeleton } from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/admin.api';

export default function AdminStoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['adminStore', id],
    queryFn: () => adminApi.getStoreDetail(id!),
    enabled: !!id,
  });

  const store = data?.data?.data;

  const ratingColumns = [
    { key: 'raterName', label: 'User', sortable: false, render: (r: any) => r.user?.name ?? '—' },
    { key: 'raterEmail', label: 'Email', sortable: false, render: (r: any) => r.user?.email ?? '—' },
    {
      key: 'value',
      label: 'Rating',
      sortable: false,
      render: (r: any) => (
        <div className="flex items-center gap-2">
          <StarRating value={r.value} readonly size="sm" />
          <span className="text-xs text-slate-400">{r.value}/5</span>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Submitted',
      sortable: false,
      render: (r: any) => new Date(r.updatedAt).toLocaleDateString(),
    },
  ];

  return (
    <Layout title="Store Detail">
      <div className="max-w-2xl">
        <button
          id="back-to-stores"
          onClick={() => navigate('/admin/stores')}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-5 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Stores
        </button>

        {isLoading ? (
          <div className="card"><FormSkeleton /></div>
        ) : store ? (
          <div className="space-y-5">
            <div className="card">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-white">{store.name}</h2>
                  <p className="text-sm text-slate-400 mt-0.5">{store.email || '—'}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <StarRating value={Math.round(store.avgRating)} readonly size="md" />
                  </div>
                  <p className="text-2xl font-bold text-amber-400 mt-1">{Number(store.avgRating).toFixed(2)}</p>
                  <p className="text-xs text-slate-500">{store.ratings?.length ?? 0} ratings</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">Address</p>
                  <p className="text-sm text-slate-200">{store.address || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">Owner</p>
                  <p className="text-sm text-slate-200">{store.owner?.name ?? 'No owner'}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Ratings ({store.ratings?.length ?? 0})</h3>
              {store.ratings?.length > 0 ? (
                <SortableTable
                  columns={ratingColumns}
                  data={store.ratings}
                  emptyMessage="No ratings yet"
                />
              ) : (
                <p className="text-sm text-slate-500 py-4 text-center">No ratings submitted yet.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-slate-500">Store not found.</p>
        )}
      </div>
    </Layout>
  );
}
