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
import { Send, Zap } from 'lucide-react';
import type { Task } from '@/lib/types';

interface SubmitTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onSubmit: (taskId: string, note?: string) => Promise<void>;
}

export function SubmitTaskModal({
  open,
  onOpenChange,
  task,
  onSubmit,
}: SubmitTaskModalProps) {
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;

    setIsSubmitting(true);
    try {
      await onSubmit(task.id, note || undefined);
      onOpenChange(false);
      setNote('');
    } catch (error) {
      console.error('Failed to submit task:', error);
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
            <Send className="h-5 w-5 text-accent" />
            Submit Task for Review
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Submit this task for your lead to review and approve.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Task Info */}
          <div className="p-4 rounded-lg bg-secondary/30 space-y-2">
            <h4 className="font-medium text-foreground">{task.title}</h4>
            {task.description && (
              <p className="text-sm text-muted-foreground">{task.description}</p>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-primary font-medium">+{task.xp_reward} XP</span>
              <span className="text-muted-foreground">upon approval</span>
            </div>
          </div>

          {/* Submission Note */}
          <div className="space-y-2">
            <Label htmlFor="note" className="text-foreground">
              Submission Note (Optional)
            </Label>
            <Textarea
              id="note"
              placeholder="Add any notes about your work, links to deliverables, etc..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className="bg-secondary/50 border-border focus:border-primary resize-none"
            />
            <p className="text-xs text-muted-foreground">
              This note will be visible to your lead during the review.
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
              disabled={isSubmitting}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isSubmitting ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Task
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default SubmitTaskModal;
