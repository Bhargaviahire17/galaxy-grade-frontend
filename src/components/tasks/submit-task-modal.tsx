'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { 
  Send, 
  Zap, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  Plus, 
  X,
  Link,
  Timer
} from 'lucide-react';
import type { Task, TaskSubmissionData } from '@/lib/types';
import { cn } from '@/lib/utils';

interface SubmitTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onSubmit: (taskId: string, data: TaskSubmissionData) => Promise<void>;
}

export function SubmitTaskModal({
  open,
  onOpenChange,
  task,
  onSubmit,
}: SubmitTaskModalProps) {
  const [description, setDescription] = useState('');
  const [submissionLinks, setSubmissionLinks] = useState<string[]>(['']);
  const [overdueReason, setOverdueReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;

    // Validation
    const isOverdue = task.deadline && new Date(task.deadline) < new Date();
    if (isOverdue && !overdueReason.trim()) {
      return; // Will be handled by form validation
    }

    setIsSubmitting(true);
    try {
      const submissionData = {
        description: description.trim() || undefined,
        submissionLinks: submissionLinks.filter(link => link.trim()).length > 0 
          ? submissionLinks.filter(link => link.trim())
          : undefined,
        overdueReason: isOverdue ? overdueReason.trim() || undefined : undefined,
      };
      
      await onSubmit(task.id, submissionData);
      onOpenChange(false);
      // Reset form
      setDescription('');
      setSubmissionLinks(['']);
      setOverdueReason('');
    } catch (error) {
      console.error('Failed to submit task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addLink = () => {
    setSubmissionLinks([...submissionLinks, '']);
  };

  const removeLink = (index: number) => {
    setSubmissionLinks(submissionLinks.filter((_, i) => i !== index));
  };

  const updateLink = (index: number, value: string) => {
    const newLinks = [...submissionLinks];
    newLinks[index] = value;
    setSubmissionLinks(newLinks);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDurationDisplay = () => {
    if (!task?.startedAt) return null;
    
    const started = new Date(task.startedAt);
    if (isNaN(started.getTime())) return null;
    
    const now = new Date();
    const diff = now.getTime() - started.getTime();
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const getOverdueStatus = () => {
    if (!task?.deadline) return { status: 'no_due_date', label: 'No Due Date', color: 'text-gray-400' };
    
    const deadline = new Date(task.deadline);
    if (isNaN(deadline.getTime())) return { status: 'invalid_date', label: 'Invalid Date', color: 'text-red-400' };
    
    const now = new Date();
    if (now > deadline) {
      return { status: 'overdue', label: 'Overdue', color: 'text-red-400' };
    } else {
      return { status: 'on_time', label: 'On Time', color: 'text-emerald-400' };
    }
  };

  const overdueStatus = getOverdueStatus();
  const isOverdue = overdueStatus.status === 'overdue';
  const isValid = !isOverdue || overdueReason.trim();

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl bg-[#0B1220]/95 backdrop-blur-xl border-[#314158]/50 text-white p-8 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-8 space-y-2">
          <DialogTitle className="text-white flex items-center gap-3 text-xl">
            <div className="p-2 bg-[#8B5CF6]/20 rounded-lg">
              <Send className="h-5 w-5 text-[#8B5CF6]" />
            </div>
            Submit Task for Review
          </DialogTitle>
          <DialogDescription className="text-[#90A1B9] text-base">
            Submit your completed work for manager review and approval.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Task Timing Card */}
          <div className="rounded-xl bg-[#1E293B]/30 border border-[#314158]/30 p-6 space-y-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <div className="p-1.5 bg-[#8B5CF6]/20 rounded-md">
                <Timer className="h-4 w-4 text-[#8B5CF6]" />
              </div>
              Task Timing
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#1E293B]/50 rounded-lg mt-0.5">
                  <Clock className="h-4 w-4 text-[#62748E]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#62748E] font-medium mb-1">Started At</p>
                  <p className="text-sm text-white">
                    {formatDate(task?.startedAt) || 'Not started yet'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#1E293B]/50 rounded-lg mt-0.5">
                  <Calendar className="h-4 w-4 text-[#62748E]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#62748E] font-medium mb-1">Due Date</p>
                  <p className={cn(
                    "text-sm",
                    overdueStatus.color
                  )}>
                    {formatDate(task?.deadline) || 'No deadline assigned'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#1E293B]/50 rounded-lg mt-0.5">
                  <Timer className="h-4 w-4 text-[#62748E]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#62748E] font-medium mb-1">Duration</p>
                  <p className="text-sm text-white">
                    {getDurationDisplay() || 'Duration not available'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#1E293B]/50 rounded-lg mt-0.5">
                  <AlertTriangle className="h-4 w-4 text-[#62748E]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#62748E] font-medium mb-1">Status</p>
                  <p className={cn(
                    "text-sm font-medium",
                    overdueStatus.color
                  )}>
                    {overdueStatus.label}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Task Info Card */}
          <div className="rounded-xl bg-[#1E293B]/30 border border-[#314158]/30 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-white text-lg mb-2">{task?.title}</h4>
                {task?.description && (
                  <p className="text-sm text-[#90A1B9] leading-relaxed">{task.description}</p>
                )}
              </div>
              <div className="ml-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-[#FFD700]/20 to-[#FFA500]/20 rounded-lg border border-[#FFD700]/30">
                  <Zap className="h-4 w-4 text-[#FFD700]" />
                  <span className="text-[#FFD700] font-semibold text-sm">
                    {task?.xpReward || task?.xpValue ? `+${task.xpReward || task.xpValue} XP` : 'No XP reward'}
                  </span>
                </div>
              </div>
            </div>
            {task?.rewardStars && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-gradient-to-r from-[#C0C0C0] to-[#E5E5E5] rounded-full"></div>
                <span className="text-xs text-[#90A1B9] capitalize">{task.rewardStars.toLowerCase()} star reward available</span>
              </div>
            )}
          </div>

          {/* Work Description */}
          <div className="space-y-4">
            <Label htmlFor="description" className="text-sm text-[#90A1B9] font-medium flex items-center gap-2">
              <div className="w-1 h-4 bg-[#8B5CF6] rounded-full"></div>
              Work Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the work you completed, challenges faced, and key outcomes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className="bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/20 resize-none text-sm leading-relaxed"
            />
            <p className="text-xs text-[#62748E] italic">
              Optional but recommended: Help your lead understand your work better.
            </p>
          </div>

          {/* Submission Links */}
          <div className="space-y-4">
            <Label className="text-sm text-[#90A1B9] font-medium flex items-center gap-2">
              <div className="p-1 bg-[#8B5CF6]/20 rounded">
                <Link className="h-3.5 w-3.5 text-[#8B5CF6]" />
              </div>
              Submission Links
            </Label>
            <div className="space-y-3">
              {submissionLinks.map((link, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2">
                      <Link className="h-4 w-4 text-[#62748E]" />
                    </div>
                    <Input
                      type="url"
                      placeholder="GitHub PR, Vercel deployment, Figma design, Drive document..."
                      value={link}
                      onChange={(e) => updateLink(index, e.target.value)}
                      className="pl-10 bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/20 text-sm"
                    />
                  </div>
                  {submissionLinks.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeLink(index)}
                      className="border-[#314158]/50 text-[#90A1B9] hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-400 px-3 h-10"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addLink}
                className="border-[#314158]/50 text-[#90A1B9] hover:bg-[#1E293B]/50 hover:text-white w-full h-10 transition-all duration-200"
              >
                <Plus className="h-3.5 w-3.5 mr-2" />
                Add Another Link
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-[#62748E]">
              <span>Examples:</span>
              <span className="px-2 py-1 bg-[#1E293B]/30 rounded">GitHub PR</span>
              <span className="px-2 py-1 bg-[#1E293B]/30 rounded">Vercel</span>
              <span className="px-2 py-1 bg-[#1E293B]/30 rounded">Figma</span>
              <span className="px-2 py-1 bg-[#1E293B]/30 rounded">Drive</span>
              <span className="px-2 py-1 bg-[#1E293B]/30 rounded">YouTube</span>
            </div>
          </div>

          {/* Overdue Reason */}
          {isOverdue && (
            <div className="space-y-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
              <Label htmlFor="overdueReason" className="text-sm text-red-400 font-medium flex items-center gap-2">
                <div className="p-1 bg-red-500/20 rounded">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </div>
                Overdue Reason <span className="text-red-500 ml-1">*</span>
              </Label>
              <Textarea
                id="overdueReason"
                placeholder="Please explain why this task is being submitted late..."
                value={overdueReason}
                onChange={(e) => setOverdueReason(e.target.value)}
                rows={4}
                required={isOverdue}
                className="bg-red-500/5 border-red-500/30 text-white placeholder:text-red-400/50 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20 resize-none text-sm"
              />
              <p className="text-xs text-red-400 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                This reason is required since the task is overdue.
              </p>
            </div>
          )}

          <DialogFooter className="flex justify-end gap-3 pt-6 border-t border-[#314158]/50 mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-[#314158]/50 text-[#90A1B9] hover:bg-[#1E293B]/50 hover:text-white px-6 h-10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !isValid}
              className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED] text-white px-6 h-10 shadow-lg shadow-[#8B5CF6]/20"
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
