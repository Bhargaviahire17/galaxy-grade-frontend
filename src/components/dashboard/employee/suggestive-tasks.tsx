'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
      setTimeout(() => {
        setShowSuccess(false);
        setIsOpen(false);
        setFormData({ title: '', description: '' });
        onTaskSubmitted?.();
      }, 1500);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.8 }}
    >
      <Card className="rounded-2xl border border-white/10 bg-linear-to-br from-[#6366F1]/5 to-transparent backdrop-blur-lg overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#F59E0B]" />
              Suggest a Task
            </CardTitle>
          </div>
          <p className="text-sm text-[#90A1B9]">
            Propose a self-initiated task for manager approval
          </p>
        </CardHeader>

        <CardContent>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="w-full bg-[#6366F1] hover:bg-[#5558E6] text-white">
                <Plus className="h-4 w-4 mr-2" />
                Submit Task Idea
              </Button>
            </DialogTrigger>

            <DialogContent className="bg-[#0B1120] border border-white/10 text-white max-w-lg p-0">
              <div className="p-6 space-y-5">
                <DialogHeader className="space-y-2">
                  <DialogTitle className="text-xl font-orbitron flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-[#F59E0B]" />
                    Suggest a Task
                  </DialogTitle>
                  <DialogDescription className="text-[#90A1B9]">
                    Propose a task you'd like to work on. Your manager will review and approve it.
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
                      Your task proposal has been sent to your manager for approval.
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
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsOpen(false)}
                        className="border-white/10 text-[#90A1B9] hover:bg-white/5"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting || !formData.title || !formData.description}
                        className="bg-[#6366F1] hover:bg-[#5558E6] text-white"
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
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default SuggestiveTasks;
