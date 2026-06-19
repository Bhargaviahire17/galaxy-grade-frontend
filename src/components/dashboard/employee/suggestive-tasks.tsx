'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { mutate as globalMutate } from 'swr';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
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
  X,
  ExternalLink,
  Trash2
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
    workProofLinks: [''],
    optionalNotes: '',
  });

  const handleQuickSelect = (title: string) => {
    setFormData(prev => ({ ...prev, title }));
  };

  const addWorkProofLink = () => {
    setFormData(prev => ({ ...prev, workProofLinks: [...prev.workProofLinks, ''] }));
  };

  const removeWorkProofLink = (index: number) => {
    setFormData(prev => ({
      ...prev,
      workProofLinks: prev.workProofLinks.filter((_, i) => i !== index)
    }));
  };

  const updateWorkProofLink = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      workProofLinks: prev.workProofLinks.map((link, i) => i === index ? value : link)
    }));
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
        setFormData({ title: '', description: '', workProofLinks: [''], optionalNotes: '' });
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
            <button className="shrink-0 inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 active:scale-[0.97] md:w-38">
              <Plus className="h-4 w-4" />Submit Idea
            </button>
          </DialogTrigger>

          <DialogContent className="bg-[#0B1120] border border-white/10 text-white max-w-4xl w-[95vw] max-h-[90vh] p-0 overflow-hidden mx-auto">
              <div className="flex flex-col h-full max-h-[90vh]">
                {/* Fixed Header */}
                <div className="shrink-0 p-6 border-b border-white/10">
                  <DialogHeader className="space-y-3">
                    <DialogTitle className="text-xl md:text-2xl font-orbitron flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/20 flex items-center justify-center">
                        <Lightbulb className="h-4 w-4 text-[#F59E0B]" />
                      </div>
                      Suggest a Task
                    </DialogTitle>
                    <DialogDescription className="text-[#90A1B9] text-base">
                      Describe work you've already completed. Your manager will review and grant your reward.
                    </DialogDescription>
                  </DialogHeader>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  {showSuccess ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-12"
                    >
                      <div className="p-6 rounded-full bg-[#22C55E]/20 mb-6">
                        <CheckCircle2 className="h-12 w-12 text-[#22C55E]" />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-3">
                        Proposal Submitted!
                      </h3>
                      <p className="text-base text-[#90A1B9] text-center max-w-md">
                        Your reward claim has been submitted. Your manager will review and grant your XP.
                      </p>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-8" id="task-form">

                      <div className="space-y-4">
                        <Label htmlFor="title" className="text-white font-medium text-base">Task Title *</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          placeholder="e.g., Implement new feature"
                          className="h-12 bg-[#1E293B]/50 border-white/10 text-white placeholder:text-[#62748E] focus:border-[#6366F1] transition-colors text-base"
                          required
                        />
                      </div>

                      <div className="space-y-4">
                        <Label htmlFor="description" className="text-white font-medium text-base">Description *</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe what you plan to accomplish..."
                          className="bg-[#1E293B]/50 border-white/10 text-white placeholder:text-[#62748E] min-h-32 resize-none focus:border-[#6366F1] transition-colors text-base"
                          required
                        />
                      </div>

                      {/* Work Proof Links */}
                      <div className="space-y-5">
                        <div>
                          <Label className="text-white font-medium text-base">Work Proof Links</Label>
                          <p className="text-sm text-[#62748E] mt-2">
                            Attach GitHub PRs, Vercel deployments, Drive docs, Figma links, etc.
                          </p>
                        </div>
                        <div className="space-y-4">
                          {formData.workProofLinks.map((link, index) => (
                            <div key={index} className="flex gap-3 items-center">
                              <Input
                                value={link}
                                onChange={(e) => updateWorkProofLink(index, e.target.value)}
                                placeholder="https://github.com/pr/123, https://vercel.app/deployment, etc."
                                className="h-11 bg-[#1E293B]/50 border-white/10 text-white placeholder:text-[#62748E] flex-1 focus:border-[#6366F1] transition-colors text-base"
                              />
                              {formData.workProofLinks.length > 1 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => removeWorkProofLink(index)}
                                  className="shrink-0 h-11 w-11 border-red-500/40 text-red-400 hover:bg-red-500/10 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addWorkProofLink}
                            className="w-full h-11 border-blue-500/40 text-blue-400 hover:bg-blue-500/10 transition-colors"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Another Link
                          </Button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>

                {/* Fixed Footer */}
                <div className="shrink-0 p-6 border-t border-white/10 bg-[#0B1120]/95 backdrop-blur-sm">
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-2 h-11 px-6 rounded-lg text-sm font-medium text-[#90A1B9] border border-white/10 hover:bg-white/5 transition-all duration-200"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                    <button
                      form="task-form"
                      type="submit"
                      disabled={isSubmitting || !formData.title || !formData.description}
                      className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg text-sm font-medium tracking-wide text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 hover:shadow-[#7C5CFF]/30 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed min-w-35"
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
                </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default SuggestiveTasks;
