import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import { adminApi } from '../../api/admin.api';

const ROLES = [
  { value: 'normal_user', label: 'Normal User' },
  { value: 'store_owner', label: 'Store Owner' },
  { value: 'admin', label: 'Admin' },
];

export default function AdminCreateUserPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'normal_user' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.length < 20) e.name = 'Name must be at least 20 characters';
    if (form.name.length > 60) e.name = 'Name must be at most 60 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/.test(form.password))
      e.password = 'Password: 8-16 chars, 1 uppercase, 1 special (!@#$%^&*)';
    if (form.address && form.address.length > 400) e.address = 'Max 400 characters';
    return e;
  };

  const mutation = useMutation({
    mutationFn: () => adminApi.createUser(form),
    onSuccess: () => {
      toast.success('User created successfully');
      navigate('/admin/users');
    },
    onError: (err: any) => toast.error(err.response?.data?.message ?? 'Failed to create user'),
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
    <Layout title="Add New User">
      <div className="max-w-lg">
        <div className="card">
          <form id="create-user-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cu-name" className="label">Full Name <span className="text-slate-500 text-xs">(20–60 chars)</span></label>
              <input id="cu-name" type="text" {...f('name')} className="input" placeholder="Full name, at least 20 characters" required />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="cu-email" className="label">Email</label>
              <input id="cu-email" type="email" {...f('email')} className="input" placeholder="user@example.com" required />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="cu-address" className="label">Address <span className="text-slate-500 text-xs">(optional)</span></label>
              <input id="cu-address" type="text" {...f('address')} className="input" placeholder="User's address" />
              {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
            </div>
            <div>
              <label htmlFor="cu-password" className="label">Password</label>
              <input id="cu-password" type="password" {...f('password')} className="input" placeholder="8-16 chars, 1 uppercase, 1 special" required />
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>
            <div>
              <label htmlFor="cu-role" className="label">Role</label>
              <select id="cu-role" {...f('role')} className="input">
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button id="cu-submit" type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
                {mutation.isPending ? 'Creating…' : 'Create User'}
              </button>
              <button type="button" onClick={() => navigate('/admin/users')} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
