'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { Star, Trophy } from 'lucide-react';
import type { Task } from '@/lib/types';

export interface RewardData {
  starType: 'SILVER' | 'GOLD' | 'PLATINUM';
  appreciationNote?: string;
}

interface RewardTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onApprove: (taskId: string, reward: RewardData) => Promise<void>;
}

const XP_MAP = { SILVER: 50, GOLD: 100, PLATINUM: 200 } as const;

const STAR_CONFIG = {
  SILVER: {
    label: 'Silver',
    color: '#C0C0C0',
    glow: 'shadow-[0_0_24px_rgba(192,192,192,0.5)]',
    border: 'border-[#C0C0C0]',
    borderDim: 'border-[#C0C0C0]/30',
    bg: 'bg-[#C0C0C0]/10',
  },
  GOLD: {
    label: 'Gold',
    color: '#FFD700',
    glow: 'shadow-[0_0_24px_rgba(255,215,0,0.5)]',
    border: 'border-[#FFD700]',
    borderDim: 'border-[#FFD700]/30',
    bg: 'bg-[#FFD700]/10',
  },
  PLATINUM: {
    label: 'Platinum',
    color: '#E5E4E2',
    glow: 'shadow-[0_0_28px_rgba(229,228,226,0.6)]',
    border: 'border-[#E5E4E2]',
    borderDim: 'border-[#E5E4E2]/30',
    bg: 'bg-[#E5E4E2]/10',
  },
} as const;

type StarType = keyof typeof STAR_CONFIG;

export function RewardTaskModal({ open, onOpenChange, task, onApprove }: RewardTaskModalProps) {
  const [starType, setStarType] = useState<StarType>('GOLD');
  const [appreciationNote, setAppreciationNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;
    setIsSubmitting(true);
    try {
      await onApprove(task.id, { starType, appreciationNote: appreciationNote.trim() || undefined });
      onOpenChange(false);
      setAppreciationNote('');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl w-full mx-auto rounded-3xl border border-white/10 bg-[#060B1F] p-5 md:p-8 shadow-2xl gap-0">
        {/* Header */}
        <div className="flex items-start justify-between pb-2 mb-4">
          <div className="space-y-1">
            <DialogTitle className="text-white font-orbitron flex items-center gap-2 text-lg">
              <Trophy className="h-5 w-5 text-[#6366F1]" />
              Approve &amp; Grant Reward
            </DialogTitle>
            <DialogDescription className="text-[#90A1B9] text-sm">
              Select a reward for <span className="text-white font-medium">{task.assignedTo?.name ?? 'the employee'}</span>
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Task info */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-sm font-medium text-white truncate">{task.title}</p>
            {task.assignedTo && (
              <p className="text-xs text-[#90A1B9] mt-1">Submitted by {task.assignedTo.name}</p>
            )}
          </div>

          {/* Star Type Selection */}
          <div className="space-y-3">
            <Label className="text-[#90A1B9] text-sm">Reward Star</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(Object.keys(STAR_CONFIG) as StarType[]).map((type) => {
                const c = STAR_CONFIG[type];
                const selected = starType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setStarType(type)}
                    className={cn(
                      'flex flex-col items-center justify-center h-[140px] rounded-2xl border-2',
                      'bg-[#0B1120]/60 backdrop-blur-sm transition-all duration-200',
                      selected
                        ? [c.border, c.bg, c.glow, 'scale-[1.02]']
                        : [c.borderDim, 'hover:border-opacity-60 hover:scale-[1.01]']
                    )}
                  >
                    <Star
                      className="h-8 w-8 mb-2 transition-transform duration-200"
                      style={{ color: c.color, transform: selected ? 'scale(1.15)' : 'scale(1)' }}
                      fill={selected ? c.color : 'none'}
                    />
                    <span className="text-white text-xs font-semibold font-orbitron">{c.label}</span>
                    <span className="text-[#62748E] text-xs mt-1">{XP_MAP[type]} XP</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Appreciation Note */}
          <div className="space-y-2">
            <Label htmlFor="note" className="text-[#90A1B9] text-sm">
              Appreciation Note <span className="text-[#62748E]">(optional)</span>
            </Label>
            <Textarea
              id="note"
              placeholder="e.g. Excellent work! Handled the client issue professionally."
              value={appreciationNote}
              onChange={(e) => setAppreciationNote(e.target.value)}
              rows={3}
              className="min-h-[110px] rounded-2xl bg-white/[0.04] border-white/10 text-white placeholder:text-[#62748E] focus:border-[#6366F1] resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-[#314158] text-[#90A1B9] hover:bg-[#1E293B]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED]',
                'shadow-[0_0_20px_rgba(99,102,241,0.3)] font-semibold'
              )}
            >
              {isSubmitting ? (
                <><Spinner className="mr-2 h-4 w-4" />Approving...</>
              ) : (
                <><Trophy className="mr-2 h-4 w-4" />Approve &amp; Grant Reward</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RewardTaskModal;
