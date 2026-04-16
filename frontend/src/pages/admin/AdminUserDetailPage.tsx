import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import { FormSkeleton } from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/admin.api';

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-sm text-slate-200">{value || '—'}</p>
    </div>
  );
}

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['adminUser', id],
    queryFn: () => adminApi.getUserDetail(id!),
    enabled: !!id,
  });

  const user = data?.data?.data;

  const roleBadge = (role: string) => {
    if (role === 'admin') return <span className="badge-admin">Admin</span>;
    if (role === 'store_owner') return <span className="badge-owner">Store Owner</span>;
    return <span className="badge-user">Normal User</span>;
  };

  return (
    <Layout title="User Detail">
      <div className="max-w-xl">
        <button
          onClick={() => navigate('/admin/users')}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-5 transition-colors"
          id="back-to-users"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Users
        </button>

        {isLoading ? (
          <div className="card"><FormSkeleton /></div>
        ) : user ? (
          <div className="space-y-4">
            <div className="card">
              {/* Avatar + name row */}
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-xl shrink-0">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h2 className="font-semibold text-white text-lg leading-tight">{user.name}</h2>
                  <div className="mt-1">{roleBadge(user.role)}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Detail label="Email" value={user.email} />
                <Detail label="Address" value={user.address} />
                <Detail label="Joined" value={new Date(user.createdAt).toLocaleDateString()} />
                <Detail label="ID" value={user.id?.slice(0, 8) + '…'} />
              </div>
            </div>

            {/* Store owner card */}
            {user.role === 'store_owner' && (
              <div className="card border-amber-500/20">
                <h3 className="font-semibold text-amber-300 mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Store Owner Info
                </h3>
                {user.stores?.length > 0 ? (
                  <div className="space-y-2">
                    <Detail label="Store Name" value={user.stores[0].name} />
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Store Avg Rating</p>
                      <div className="flex items-center gap-2">
                        <StarRating value={Math.round(user.storeAvgRating ?? 0)} readonly size="sm" />
                        <span className="text-sm text-amber-300 font-semibold">
                          {user.storeAvgRating != null ? Number(user.storeAvgRating).toFixed(2) : 'No ratings yet'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No store assigned to this owner yet.</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-slate-500">User not found.</p>
        )}
      </div>
    </Layout>
  );
}
