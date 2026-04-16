import { useState } from 'react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { authApi } from '../api/auth.api';

export default function ChangePasswordPage() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.currentPassword) e.currentPassword = 'Required';
    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/.test(form.newPassword))
      e.newPassword = 'Password: 8-16 chars, 1 uppercase, 1 special character (!@#$%^&*)';
    if (form.newPassword !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await authApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed successfully');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <Layout title="Change Password">
      <div className="max-w-md">
        <div className="card">
          <p className="text-slate-400 text-sm mb-6">
            Update your password. New password must be 8–16 characters and include at least one uppercase letter and one special character.
          </p>
          <form id="change-password-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cp-current" className="label">Current Password</label>
              <input id="cp-current" type="password" {...field('currentPassword')} className="input" placeholder="Your current password" required />
              {errors.currentPassword && <p className="text-red-400 text-xs mt-1">{errors.currentPassword}</p>}
            </div>
            <div>
              <label htmlFor="cp-new" className="label">New Password</label>
              <input id="cp-new" type="password" {...field('newPassword')} className="input" placeholder="8-16 chars, uppercase + special" required />
              {errors.newPassword && <p className="text-red-400 text-xs mt-1">{errors.newPassword}</p>}
            </div>
            <div>
              <label htmlFor="cp-confirm" className="label">Confirm New Password</label>
              <input id="cp-confirm" type="password" {...field('confirm')} className="input" placeholder="Repeat new password" required />
              {errors.confirm && <p className="text-red-400 text-xs mt-1">{errors.confirm}</p>}
            </div>
            <button id="cp-submit" type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Changing password…' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
