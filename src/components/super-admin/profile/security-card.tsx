'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import api from '@/lib/api/axios';
import { cn } from '@/lib/utils';

interface SecurityCardProps {
  lastLoginAt?: string;
}

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

function strength(pw: string) {
  return [pw.length >= 8, /[A-Z]/.test(pw), /[a-z]/.test(pw), /\d/.test(pw), /[!@#$%^&*(),.?":{}|<>]/.test(pw)]
    .filter(Boolean).length;
}

const STRENGTH_META = [
  null,
  { label: 'Very weak', bar: 'w-1/5 bg-red-500' },
  { label: 'Weak',      bar: 'w-2/5 bg-orange-500' },
  { label: 'Fair',      bar: 'w-3/5 bg-amber-500' },
  { label: 'Good',      bar: 'w-4/5 bg-lime-500' },
  { label: 'Strong',    bar: 'w-full bg-emerald-500' },
];

type FieldKey = keyof typeof EMPTY;
type ShowKey = 'current' | 'new' | 'confirm';

const FIELDS: { key: FieldKey; showKey: ShowKey; label: string }[] = [
  { key: 'currentPassword',  showKey: 'current', label: 'Current Password' },
  { key: 'newPassword',      showKey: 'new',     label: 'New Password' },
  { key: 'confirmPassword',  showKey: 'confirm', label: 'Confirm New Password' },
];

export function SecurityCard({ lastLoginAt }: SecurityCardProps) {
  const [show, setShow]     = useState<Record<ShowKey, boolean>>({ current: false, new: false, confirm: false });
  const [form, setForm]     = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]   = useState<string | null>(null);

  const set = (k: FieldKey) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const toggleShow = (k: ShowKey) => setShow(p => ({ ...p, [k]: !p[k] }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      return setError('Please fill in all fields');
    }
    if (form.newPassword.length < 8) {
      return setError('Password must be at least 8 characters');
    }
    if (!/[A-Z]/.test(form.newPassword) || !/[a-z]/.test(form.newPassword) ||
        !/\d/.test(form.newPassword) || !/[!@#$%^&*(),.?":{}|<>]/.test(form.newPassword)) {
      return setError('Must contain uppercase, lowercase, number and special character');
    }
    if (form.newPassword !== form.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      await api.patch('/profile/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess(true);
      setForm(EMPTY);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const s = strength(form.newPassword);
  const meta = form.newPassword ? STRENGTH_META[s] : null;

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm rounded-2xl overflow-hidden">
      <CardHeader className="border-b border-white/5 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-500/10">
            <Shield className="h-5 w-5 text-rose-400" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-white">Security</CardTitle>
            <p className="text-xs text-[#62748E] mt-0.5">Update your password to keep your account secure</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Three fields — stacked on mobile, 3-col on md+ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FIELDS.map(({ key, showKey, label }) => (
              <div key={key} className="space-y-1.5">
                <Label className="text-xs font-medium text-[#90A1B9] uppercase tracking-wide">
                  {label}
                </Label>
                <div className="relative">
                  <Input
                    type={show[showKey] ? 'text' : 'password'}
                    value={form[key]}
                    onChange={set(key)}
                    placeholder="••••••••"
                    className="bg-[#0D1829]/80 border-[#314158]/60 text-white placeholder:text-[#3D5068] focus-visible:border-rose-500/60 focus-visible:ring-rose-500/20 pr-10 h-10"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => toggleShow(showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3D5068] hover:text-[#90A1B9] transition-colors"
                  >
                    {show[showKey] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Strength bar — only under new password */}
                {key === 'newPassword' && form.newPassword && meta && (
                  <div className="space-y-1 pt-0.5">
                    <div className="h-1 w-full rounded-full bg-[#1E293B]">
                      <div className={cn('h-1 rounded-full transition-all duration-300', meta.bar)} />
                    </div>
                    <p className="text-xs text-[#62748E]">{meta.label}</p>
                  </div>
                )}

                {/* Mismatch hint */}
                {key === 'confirmPassword' && form.confirmPassword && form.newPassword !== form.confirmPassword && (
                  <p className="text-xs text-red-400">Passwords do not match</p>
                )}
              </div>
            ))}
          </div>

          {/* Feedback */}
          {error && (
            <div className="flex items-center gap-2.5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2.5 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <p className="text-sm text-emerald-400">Password changed successfully</p>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white shadow-lg shadow-rose-500/20 px-6"
            >
              {loading
                ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Updating…</>
                : <><Lock className="h-4 w-4 mr-2" />Update Password</>}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
