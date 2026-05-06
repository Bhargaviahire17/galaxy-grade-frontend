'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface RejectTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onReject: (taskId: string, reason: string) => Promise<void>;
}

export function RejectTaskModal({
  open,
  onOpenChange,
  task,
  onReject,
}: RejectTaskModalProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) { setError(true); return; }
    if (!task) return;
    setError(false);

    setIsSubmitting(true);
    try {
      await onReject(task.id, reason);
      onOpenChange(false);
      setReason('');
      setError(false);
    } catch (error) {
      console.error('Failed to reject task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full rounded-3xl border border-white/10 bg-[#060B1F] p-6 md:p-8 shadow-2xl gap-0 animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-start justify-between pb-2 mb-5">
          <div className="space-y-1">
            <DialogTitle className="text-2xl font-semibold text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
              Reject Task
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-400">
              Provide feedback on why this task is being rejected.
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Task Info */}
          <div className="rounded-2xl border border-red-500/10 bg-red-500/[0.04] p-4 space-y-1">
            <p className="text-lg font-semibold text-white">{task.title}</p>
            {task.assignedTo && (
              <p className="text-sm text-slate-400">Submitted by {task.assignedTo.name}</p>
            )}
            {task.submissionNote && (
              <div className="mt-3 pt-3 border-t border-white/5">
                <p className="text-xs text-slate-500 mb-1">Submission note</p>
                <p className="text-sm text-slate-300">{task.submissionNote}</p>
              </div>
            )}
          </div>

          {/* Rejection Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm text-slate-400">
              Rejection Reason <span className="text-red-400">*</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="Explain what needs to be improved or corrected..."
              value={reason}
              onChange={(e) => { setReason(e.target.value); if (error) setError(false); }}
              rows={4}
              className={cn(
                'min-h-[120px] rounded-2xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:ring-2 focus:ring-[#8B5CF6]/20 resize-none transition-colors',
                error ? 'border-red-500/60 focus:border-red-500' : 'border-white/10 focus:border-[#8B5CF6]'
              )}
            />
            {error && (
              <p className="text-sm text-red-400">Rejection reason is required.</p>
            )}
            <p className="text-xs text-slate-500 leading-relaxed">
              Employees will see this feedback and can revise the task accordingly.
            </p>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-white/10 text-slate-400 hover:bg-white/[0.04] hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white font-semibold shadow-lg hover:shadow-red-500/20 transition-all"
            >
              {isSubmitting ? (
                <><Spinner className="mr-2 h-4 w-4" />Rejecting...</>
              ) : (
                <><X className="mr-2 h-4 w-4" />Reject Task</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RejectTaskModal;
