'use client';

import { useState } from 'react';
import { Copy, Check, AlertTriangle, ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { AdminCredentials } from '@/services/tenants.service';

interface AdminCredentialsModalProps {
  credentials: AdminCredentials | null;
  onClose: () => void;
  title?: string;
  description?: string;
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-[#62748E] uppercase tracking-widest">{label}</p>
      <div className="flex items-center gap-3 bg-[#0B1120] border border-[#314158]/60 rounded-xl px-4 py-3 group hover:border-[#314158] transition-colors">
        <span className="flex-1 text-sm text-white font-mono truncate leading-relaxed">{value}</span>
        <button
          onClick={handleCopy}
          className="shrink-0 text-[#62748E] hover:text-white transition-colors ml-1"
          aria-label={`Copy ${label}`}
        >
          {copied
            ? <Check className="h-4 w-4 text-emerald-400" />
            : <Copy className="h-4 w-4 opacity-70 hover:opacity-100" />
          }
        </button>
      </div>
    </div>
  );
}

export function AdminCredentialsModal({ credentials, onClose, title, description }: AdminCredentialsModalProps) {
  const [allCopied, setAllCopied] = useState(false);

  if (!credentials) return null;

  const handleCopyAll = async () => {
    const text = `Name: ${credentials.name}\nEmail: ${credentials.email}\nPassword: ${credentials.tempPassword}`;
    await navigator.clipboard.writeText(text);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
  };

  return (
    <Dialog open={!!credentials} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        className="bg-[#0F172A] border-[#314158]/50 text-white sm:max-w-lg p-0"
        showCloseButton={false}
      >
        {/* ── Header ── */}
        <DialogHeader className="px-8 pt-8 pb-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <DialogTitle className="text-white text-xl">
              {title ?? 'Admin Credentials Created'}
            </DialogTitle>
          </div>
          <DialogDescription className="text-[#90A1B9] text-sm leading-relaxed">
            {description ?? 'Share these credentials with the organization admin to get them started.'}
          </DialogDescription>
        </DialogHeader>

        {/* ── Fields ── */}
        <div className="px-8 pt-6 pb-2 space-y-4">
          <CopyField label="Name" value={credentials.name} />
          <CopyField label="Email" value={credentials.email} />
          <CopyField label="Temporary Password" value={credentials.tempPassword} />
        </div>

        {/* ── Warning ── */}
        <div className="px-8 pt-4 pb-2">
          <div className="flex items-start gap-3 rounded-xl bg-amber-500/10 border border-amber-500/20 p-4">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-300 leading-relaxed">
              This password will <span className="font-semibold">not be shown again</span>. Copy it before closing this window.
            </p>
          </div>
        </div>

        {/* ── Actions ── */}
        <DialogFooter className="px-8 py-6 gap-3">
          <Button
            variant="outline"
            onClick={handleCopyAll}
            className="border-[#314158] text-[#90A1B9] hover:text-white hover:bg-[#1E293B] hover:border-[#6366F1]/50 transition-colors"
          >
            {allCopied
              ? <><Check className="h-4 w-4 mr-2 text-emerald-400" />Copied!</>
              : <><Copy className="h-4 w-4 mr-2" />Copy All</>
            }
          </Button>
          <Button
            onClick={onClose}
            className="bg-[#6366F1] hover:bg-[#5558E3] text-white transition-colors"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
