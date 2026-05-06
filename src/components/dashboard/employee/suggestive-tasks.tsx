'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { mutate as globalMutate } from 'swr';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Lightbulb,
  Plus,
  CheckCircle2,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { employeeDashboardService } from '@/services/employee-dashboard.service';

interface SuggestiveTasksProps {
  onTaskSubmitted?: () => void;
}

const suggestedTaskIdeas = [
  'Code Review Session',
  'Documentation Update',
  'Bug Fix Contribution',
  'Team Knowledge Sharing',
  'Process Improvement',
];

export function SuggestiveTasks({ onTaskSubmitted }: SuggestiveTasksProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });

  const handleQuickSelect = (title: string) => {
    setFormData({ ...formData, title });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await employeeDashboardService.proposeTask(formData);

    setIsSubmitting(false);

    if (result.data) {
      setShowSuccess(true);
      // Invalidate all task-related SWR caches so Quest Log updates immediately
      await globalMutate((key: unknown) => {
        if (typeof key !== 'string') return false;
        return key.startsWith('my-tasks') || key.startsWith('tasks');
      });
      setTimeout(() => {
        setShowSuccess(false);
        setIsOpen(false);
        setFormData({ title: '', description: '' });
        onTaskSubmitted?.();
      }, 1500);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-[#6366F1]/5 to-transparent py-5 px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#F59E0B]/15 border border-[#F59E0B]/20 flex items-center justify-center shrink-0">
            <Lightbulb className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">Suggest a Task</p>
            <p className="text-xs text-slate-400">Claim a reward for work you've already completed</p>
          </div>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <button className="shrink-0 inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 active:scale-[0.97]">
              <Plus className="h-4 w-4" />Submit Idea
            </button>
          </DialogTrigger>

            <DialogContent className="bg-[#0B1120] border border-white/10 text-white max-w-lg p-0">
              <div className="p-6 space-y-5">
                <DialogHeader className="space-y-2">
                  <DialogTitle className="text-xl font-orbitron flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-[#F59E0B]" />
                    Suggest a Task
                  </DialogTitle>
                  <DialogDescription className="text-[#90A1B9]">
                    Describe work you've already completed. Your manager will review and grant your reward.
                  </DialogDescription>
                </DialogHeader>

                {showSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-8"
                  >
                    <div className="p-4 rounded-full bg-[#22C55E]/20 mb-4">
                      <CheckCircle2 className="h-8 w-8 text-[#22C55E]" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Proposal Submitted!
                    </h3>
                    <p className="text-sm text-[#90A1B9] text-center">
                      Your reward claim has been submitted. Your manager will review and grant your XP.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Quick Suggestions */}
                    <div className="space-y-2">
                      <Label className="text-sm text-[#90A1B9]">Quick Suggestions</Label>
                      <div className="flex flex-wrap gap-2">
                        {suggestedTaskIdeas.map((idea) => (
                          <button
                            key={idea}
                            type="button"
                            onClick={() => handleQuickSelect(idea)}
                            className={cn(
                              'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                              formData.title === idea
                                ? 'bg-[#6366F1] text-white'
                                : 'bg-[#1E293B] text-[#90A1B9] hover:bg-[#314158]'
                            )}
                          >
                            {idea}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-white">Task Title</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Implement new feature"
                        className="bg-[#1E293B]/50 border-white/10 text-white placeholder:text-[#62748E]"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-white">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe what you plan to accomplish..."
                        className="bg-[#1E293B]/50 border-white/10 text-white placeholder:text-[#62748E] min-h-[120px] resize-none"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-[#90A1B9] border border-white/10 hover:bg-white/5 transition-all duration-200"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !formData.title || !formData.description}
                        className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-sm font-medium tracking-wide text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 hover:shadow-[#7C5CFF]/30 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full"
                          />
                        ) : (
                          'Submit Proposal'
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </DialogContent>
          </Dialog>
      </div>
    </div>
  );
}

export default SuggestiveTasks;
