import { useQuery } from '@tanstack/react-query';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import SortableTable from '../../components/SortableTable';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/admin.api';

export default function OwnerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['ownerDashboard'],
    queryFn: () => adminApi.getOwnerDashboard(),
  });

  const info = data?.data?.data;
  const store = info?.store;
  const ratings: any[] = info?.ratings ?? [];
  const avgRating: number = info?.avgRating ?? 0;

  const ratingColumns = [
    { key: 'raterName', label: 'Rated By', sortable: false },
    { key: 'raterEmail', label: 'Email', sortable: false },
    {
      key: 'value',
      label: 'Rating',
      sortable: false,
      render: (r: any) => (
        <div className="flex items-center gap-2">
          <StarRating value={r.value} readonly size="sm" />
          <span className="text-xs text-amber-400 font-semibold">{r.value}/5</span>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Last Updated',
      sortable: false,
      render: (r: any) => (
        <span className="text-slate-400 text-xs">
          {new Date(r.updatedAt).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric',
          })}
        </span>
      ),
    },
  ];

  return (
    <Layout title="My Store Dashboard">
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : !store ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-300 mb-2">No Store Assigned</h2>
          <p className="text-slate-500 text-sm">Ask an admin to assign a store to your account.</p>
        </div>
      ) : (
        <>
          {/* Store info + stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <div className="md:col-span-2 card">
              <h2 className="text-xl font-bold text-white mb-1">{store.name}</h2>
              {store.email && <p className="text-sm text-slate-400">{store.email}</p>}
              {store.address && <p className="text-sm text-slate-500 mt-1">{store.address}</p>}
            </div>
            <div className="card flex flex-col items-center justify-center text-center gap-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Average Rating</p>
              <p className="text-5xl font-bold text-amber-400">{avgRating > 0 ? avgRating.toFixed(2) : '—'}</p>
              <StarRating value={Math.round(avgRating)} readonly size="lg" />
              <p className="text-xs text-slate-500">{ratings.length} review{ratings.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          {/* Ratings table */}
          <div className="card">
            <h3 className="font-semibold text-slate-200 mb-4">
              Customer Ratings
              <span className="ml-2 text-xs font-normal text-slate-500">({ratings.length} total)</span>
            </h3>
            {isLoading ? (
              <TableSkeleton rows={5} cols={4} />
            ) : ratings.length > 0 ? (
              <SortableTable
                columns={ratingColumns}
                data={ratings}
                emptyMessage="No ratings yet"
              />
            ) : (
              <div className="py-12 text-center">
                <p className="text-slate-500 text-sm">No ratings submitted yet.</p>
                <p className="text-slate-600 text-xs mt-1">Ratings will appear here once customers rate your store.</p>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
