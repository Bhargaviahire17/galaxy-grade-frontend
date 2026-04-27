'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, X } from 'lucide-react';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !reason.trim()) return;

    setIsSubmitting(true);
    try {
      await onReject(task.id, reason);
      onOpenChange(false);
      setReason('');
    } catch (error) {
      console.error('Failed to reject task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            Reject Task
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Provide feedback on why this task is being rejected.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Task Info */}
          <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20 space-y-2">
            <h4 className="font-medium text-foreground">{task.title}</h4>
            {task.assignedTo && (
              <p className="text-sm text-muted-foreground">
                Submitted by {task.assignedTo.name}
              </p>
            )}
            {task.submissionNote && (
              <div className="mt-2 p-2 rounded bg-secondary/50">
                <p className="text-xs text-muted-foreground mb-1">Submission note:</p>
                <p className="text-sm text-foreground">{task.submissionNote}</p>
              </div>
            )}
          </div>

          {/* Rejection Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-foreground">
              Rejection Reason <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="Explain what needs to be improved or corrected..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              required
              className="bg-secondary/50 border-border focus:border-primary resize-none"
            />
            <p className="text-xs text-muted-foreground">
              The employee will see this feedback and the task will be returned to them.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-border text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !reason.trim()}
              variant="destructive"
            >
              {isSubmitting ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Rejecting...
                </>
              ) : (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Reject Task
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RejectTaskModal;
