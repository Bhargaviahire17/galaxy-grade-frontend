'use client';

import { CheckCircle2, Mail } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface AdminCredentialsModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminCredentialsModal({ open, onClose }: AdminCredentialsModalProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent
        className="bg-[#0F172A] border-[#314158]/50 text-white sm:max-w-md p-0"
        showCloseButton={false}
      >
        <DialogHeader className="px-8 pt-8 pb-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            </div>
            <DialogTitle className="text-white text-xl">
              Organization Created Successfully 🚀
            </DialogTitle>
          </div>
          <DialogDescription className="text-[#90A1B9] text-sm leading-relaxed">
            Admin credentials have been sent securely.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pt-6 pb-2">
          <div className="flex items-start gap-3 rounded-xl bg-[#1E293B] border border-[#314158]/50 p-4">
            <Mail className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-[#90A1B9] leading-relaxed">
              During development, the email preview is printed in the backend terminal.
            </p>
          </div>
        </div>

        <DialogFooter className="px-8 py-6">
          <Button onClick={onClose} variant="primary" className="w-full">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
