'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface ReassignTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onReassign: (taskId: string, feedbackNote: string) => Promise<void>;
}

export function ReassignTaskModal({ open, onOpenChange, task, onReassign }: ReassignTaskModalProps) {
  const [feedbackNote, setFeedbackNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackNote.trim()) {
      setError('Revision feedback is required');
      return;
    }
    if (!task) return;
    setError('');

    setIsSubmitting(true);
    try {
      await onReassign(task.id, feedbackNote);
      onOpenChange(false);
      setFeedbackNote('');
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
              <RefreshCw className="h-5 w-5 text-amber-400 shrink-0" />
              Request Revision
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-400 leading-relaxed">
              Send this task back to the employee with feedback to fix and resubmit.
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Task Info */}
          <div className="rounded-2xl border border-amber-500/10 bg-amber-500/[0.04] p-4 space-y-1">
            <p className="text-lg font-semibold text-white">{task.title}</p>
            {task.assignedTo && (
              <p className="text-sm text-slate-400">Submitted by {task.assignedTo.name}</p>
            )}
          </div>

          {/* Feedback */}
          <div className="space-y-2">
            <Label htmlFor="feedback" className="text-sm text-slate-400">
              Feedback Note <span className="text-amber-400">*</span>
            </Label>
            <Textarea
              id="feedback"
              placeholder="Describe what needs to be fixed or improved..."
              value={feedbackNote}
              onChange={(e) => { setFeedbackNote(e.target.value); if (error) setError(''); }}
              rows={4}
              className={cn(
                'min-h-[120px] rounded-2xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:ring-2 focus:ring-[#F59E0B]/20 resize-none transition-colors',
                error ? 'border-amber-500/60 focus:border-amber-500' : 'border-white/10 focus:border-[#F59E0B]'
              )}
            />
            {error && (
              <p className="text-sm text-amber-400">{error}</p>
            )}
            <p className="text-xs text-slate-500 leading-relaxed">
              The employee will receive this feedback and can revise the task before resubmitting.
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
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-lg hover:shadow-amber-500/20 transition-all"
            >
              {isSubmitting ? (
                <><Spinner className="mr-2 h-4 w-4" />Sending...</>
              ) : (
                <><RefreshCw className="mr-2 h-4 w-4" />Request Revision</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ReassignTaskModal;
