import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import { adminApi } from '../../api/admin.api';

export default function AdminCreateStorePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch store_owners for the dropdown
  const { data: usersData } = useQuery({
    queryKey: ['storeOwners'],
    queryFn: () => adminApi.getUsers({ limit: 100, sortBy: 'name', sortOrder: 'ASC' }),
  });
  const owners = (usersData?.data?.data?.items ?? []).filter((u: any) => u.role === 'store_owner');

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.length < 20) e.name = 'Store name must be at least 20 characters';
    if (form.name.length > 60) e.name = 'Store name must be at most 60 characters';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (form.address && form.address.length > 400) e.address = 'Max 400 characters';
    return e;
  };

  const mutation = useMutation({
    mutationFn: () => adminApi.createStore({ ...form, ownerId: form.ownerId || undefined }),
    onSuccess: () => {
      toast.success('Store created successfully');
      navigate('/admin/stores');
    },
    onError: (err: any) => toast.error(err.response?.data?.message ?? 'Failed to create store'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) mutation.mutate();
  };

  const f = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  return (
    <Layout title="Add New Store">
      <div className="max-w-lg">
        <div className="card">
          <form id="create-store-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cs-name" className="label">Store Name <span className="text-slate-500 text-xs">(20–60 chars)</span></label>
              <input id="cs-name" type="text" {...f('name')} className="input" placeholder="Store name, at least 20 characters" required />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="cs-email" className="label">Store Email <span className="text-slate-500 text-xs">(optional)</span></label>
              <input id="cs-email" type="email" {...f('email')} className="input" placeholder="store@example.com" />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="cs-address" className="label">Address <span className="text-slate-500 text-xs">(optional)</span></label>
              <input id="cs-address" type="text" {...f('address')} className="input" placeholder="Store address" />
              {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
            </div>
            <div>
              <label htmlFor="cs-owner" className="label">Assign Owner <span className="text-slate-500 text-xs">(optional)</span></label>
              <select id="cs-owner" {...f('ownerId')} className="input">
                <option value="">— No owner —</option>
                {owners.map((o: any) => (
                  <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button id="cs-submit" type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
                {mutation.isPending ? 'Creating…' : 'Create Store'}
              </button>
              <button type="button" onClick={() => navigate('/admin/stores')} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
