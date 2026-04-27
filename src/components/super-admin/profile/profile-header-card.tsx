'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Crown, Mail, Pencil, Check, X, Copy, CheckCheck, Loader2, ShieldCheck,
} from 'lucide-react';
import { roleDisplayNames } from '@/lib/navigation';
import { safeRelativeTime } from '@/lib/date';
import api from '@/lib/api/axios';
import type { UserRole } from '@/lib/types';

interface ProfileHeaderCardProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    lastLoginAt?: string;
    createdAt?: string;
  } | null;
  mutate: () => void;
}

export function ProfileHeaderCard({ user, mutate }: ProfileHeaderCardProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const startEdit = () => { setName(user.name); setEditing(true); };
  const cancelEdit = () => setEditing(false);

  const saveEdit = async () => {
    if (!name.trim() || name.trim() === user.name) { setEditing(false); return; }
    setSaving(true);
    try {
      await api.patch('/profile/update', { name: name.trim() });
      mutate();
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const copyEmail = async () => {
    await navigator.clipboard.writeText(user.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm rounded-2xl overflow-hidden">
      {/* Gradient accent bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="relative shrink-0">
            <Avatar className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-white/10 shadow-lg shadow-indigo-500/10">
              <AvatarFallback className="text-2xl font-bold text-white bg-transparent tracking-wide">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-2 -right-2 p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30 shadow-sm">
              <Crown className="h-3.5 w-3.5 text-amber-400" />
            </div>
          </div>

          {/* Name / email / badges */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* Name row */}
            {editing ? (
              <div className="flex items-center gap-2">
                <Input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                  className="h-9 max-w-xs bg-[#1E293B]/60 border-indigo-500/50 text-white text-lg font-bold focus-visible:ring-indigo-500/30"
                  autoFocus
                  disabled={saving}
                />
                <Button size="icon" variant="ghost" onClick={saveEdit} disabled={saving}
                  className="h-8 w-8 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={cancelEdit} disabled={saving}
                  className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h2 className="text-xl font-bold text-white truncate">{user.name}</h2>
                <button
                  onClick={startEdit}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-white/10"
                  title="Edit name"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#90A1B9]" />
                </button>
              </div>
            )}

            {/* Email row */}
            <div className="flex items-center gap-2 group">
              <Mail className="h-4 w-4 text-[#62748E] shrink-0" />
              <span className="text-sm text-[#90A1B9] truncate">{user.email}</span>
              <button
                onClick={copyEmail}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-white/10"
                title="Copy email"
              >
                {copied
                  ? <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
                  : <Copy className="h-3.5 w-3.5 text-[#62748E]" />}
              </button>
            </div>

            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="bg-indigo-500/10 text-indigo-300 border-indigo-500/30 font-mono text-xs uppercase tracking-wide gap-1.5">
                <ShieldCheck className="h-3 w-3" />
                {roleDisplayNames[user.role]}
              </Badge>
              <Badge variant="outline" className={
                user.isActive
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-red-500/10 text-red-400 border-red-500/30'
              }>
                <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${user.isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
                {user.isActive ? 'Active' : 'Inactive'}
              </Badge>
              {user.lastLoginAt && (
                <span className="text-xs text-[#62748E]">
                  Last active {safeRelativeTime(user.lastLoginAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
