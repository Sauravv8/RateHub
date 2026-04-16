import { useQuery } from '@tanstack/react-query';
import Layout from '../../components/Layout';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/admin.api';

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="stat-card">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`text-4xl font-bold mt-1 ${color}`}>{value.toLocaleString()}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: () => adminApi.getDashboard(),
  });

  const stats = data?.data?.data;

  return (
    <Layout title="Admin Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <StatCard label="Total Users" value={stats?.totalUsers ?? 0} color="text-brand-400" />
            <StatCard label="Total Stores" value={stats?.totalStores ?? 0} color="text-amber-400" />
            <StatCard label="Total Ratings" value={stats?.totalRatings ?? 0} color="text-emerald-400" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card">
          <h2 className="font-semibold text-slate-200 mb-3">Quick Actions</h2>
          <div className="space-y-2">
            <a href="/admin/users/new" className="flex items-center gap-3 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-brand-600/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">Add New User</p>
                <p className="text-xs text-slate-500">Create admin, owner, or normal user</p>
              </div>
            </a>
            <a href="/admin/stores/new" className="flex items-center gap-3 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">Add New Store</p>
                <p className="text-xs text-slate-500">Register a new store on the platform</p>
              </div>
            </a>
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-slate-200 mb-3">Platform Overview</h2>
          <div className="space-y-3">
            {[
              { label: 'Users per Store', value: stats ? (stats.totalUsers / Math.max(stats.totalStores, 1)).toFixed(1) : '—', unit: 'avg' },
              { label: 'Ratings per Store', value: stats ? (stats.totalRatings / Math.max(stats.totalStores, 1)).toFixed(1) : '—', unit: 'avg' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0">
                <span className="text-sm text-slate-400">{item.label}</span>
                <span className="text-sm font-semibold text-slate-200">{item.value} <span className="text-slate-500 font-normal text-xs">{item.unit}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
