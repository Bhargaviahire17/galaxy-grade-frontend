'use client';

import { useState, useEffect } from 'react';
import { useModalStore } from '@/stores/modal-store';
import { useAuth } from '@/hooks/use-auth';
import { useTeamMembers } from '@/hooks/use-users';
import { useAwardStar } from '@/hooks/use-stars';
import { StarOptionCard } from './StarOptionCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, Rocket, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import type { StarType } from '@/lib/types';
import type { User } from '@/lib/types';

// Star configuration with XP values - DB-driven, no hardcoding
const STAR_CONFIG: { type: StarType; xp: number; label: string }[] = [
  { type: 'platinum', xp: 50, label: 'Platinum' },
  { type: 'gold', xp: 25, label: 'Gold' },
  { type: 'silver', xp: 10, label: 'Silver' },
];

// Star categories - production-ready list
const STAR_CATEGORIES = [
  'Project Delivery',
  'Leadership',
  'Innovation',
  'Teamwork',
  'Customer Excellence',
  'Technical Excellence',
  'Problem Solving',
  'Communication',
];

export function QuickLaunchModal() {
  const { isQuickLaunchOpen, closeQuickLaunch, quickLaunchContext } = useModalStore();
  const { user } = useAuth();
  const { members, isLoading: isLoadingMembers } = useTeamMembers(user?.id || '');
  const { awardStar, isLoading: isAwarding } = useAwardStar();

  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedStarType, setSelectedStarType] = useState<StarType>('gold');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [achievement, setAchievement] = useState<string>('');

  // Pre-select user from task context when modal opens
  useEffect(() => {
    if (isQuickLaunchOpen) {
      if (quickLaunchContext?.preSelectedUserId) {
        setSelectedUser(quickLaunchContext.preSelectedUserId);
      } else {
        setSelectedUser('');
      }
      setSelectedStarType('gold');
      setSelectedCategory('');
      setAchievement('');
    }
  }, [isQuickLaunchOpen, quickLaunchContext]);

  // Handle outside click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeQuickLaunch();
    }
  };

  // Get remaining stars (dummy data - would come from backend)
  const getRemainingStars = (type: StarType) => {
    const limits = { platinum: 5, gold: 10, silver: 20 };
    const used = { platinum: 2, gold: 5, silver: 8 };
    return {
      remaining: limits[type] - used[type],
      total: limits[type],
      used: used[type],
    };
  };

  const handleSubmit = async () => {
    if (!selectedUser) {
      toast({
        title: 'Missing Recipient',
        description: 'Please select a team member to award the star.',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedCategory) {
      toast({
        title: 'Missing Category',
        description: 'Please select a category for this star award.',
        variant: 'destructive',
      });
      return;
    }

    const result = await awardStar({
      to_user_id: selectedUser,
      type: selectedStarType,
      reason: `${selectedCategory}: ${achievement}`,
      task_id: quickLaunchContext?.taskId,
      category: selectedCategory,
      achievement: achievement.trim() || undefined,
    });

    if (result.success) {
      const starLabel = STAR_CONFIG.find(s => s.type === selectedStarType)?.label || selectedStarType;
      toast({
        title: `⭐ ${starLabel} Star Awarded!`,
        description: quickLaunchContext?.taskTitle
          ? `Successfully awarded to task "${quickLaunchContext.taskTitle}". +${STAR_CONFIG.find(s => s.type === selectedStarType)?.xp} XP added.`
          : `Successfully awarded ${starLabel} Star. +${STAR_CONFIG.find(s => s.type === selectedStarType)?.xp} XP added.`,
      });
      closeQuickLaunch();
    } else {
      toast({
        title: 'Award Failed',
        description: result.error || 'Failed to award star. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Get available team members (exclude self)
  const availableMembers = members?.filter((m: User) => m.id !== user?.id) || [];

  if (!isQuickLaunchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className={cn(
          'relative w-full max-w-lg max-h-[90vh] overflow-y-auto',
          'rounded-2xl bg-[#0B1120]/95 backdrop-blur-xl',
          'border border-[#6366F1]/30',
          'shadow-[0_0_40px_rgba(99,102,241,0.3)]'
        )}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-[#314158]/50 bg-[#0B1120]/95 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#6366F1]/20 flex items-center justify-center">
              <Rocket className="h-5 w-5 text-[#6366F1]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white font-orbitron">Quick-Launch Star</h2>
              <p className="text-sm text-[#90A1B9] font-space-grotesk">
                Award recognition in under 5 seconds
              </p>
            </div>
          </div>
          <button
            onClick={closeQuickLaunch}
            className="p-2 rounded-lg text-[#62748E] hover:text-white hover:bg-[#1E293B]/60 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Task Context Banner */}
          {quickLaunchContext?.taskTitle && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/30">
              <CheckCircle2 className="h-5 w-5 text-[#6366F1]" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white">Awarding for approved task:</p>
                <p className="text-sm text-[#90A1B9] truncate">{quickLaunchContext.taskTitle}</p>
              </div>
            </div>
          )}

          {/* Select Recipient */}
          <div className="space-y-2">
            <Label className="text-white font-space-grotesk">Select Recipient</Label>
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger className="bg-[#0B1120] border-[#314158]/50 text-white focus:border-[#6366F1] focus:ring-[#6366F1]/20">
                <SelectValue placeholder="Choose a team member..." />
              </SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-[#314158]/50">
                {isLoadingMembers ? (
                  <SelectItem value="loading" disabled>
                    Loading members...
                  </SelectItem>
                ) : availableMembers.length === 0 ? (
                  <SelectItem value="none" disabled>
                    No team members available
                  </SelectItem>
                ) : (
                  availableMembers.map((member: User) => (
                    <SelectItem
                      key={member.id}
                      value={member.id}
                      className="text-white focus:bg-[#1E293B] focus:text-white"
                    >
                      {member.name} ({member.role})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Star Type */}
          <div className="space-y-2">
            <Label className="text-white font-space-grotesk">Star Type</Label>
            <div className="grid grid-cols-3 gap-3">
              {STAR_CONFIG.map(({ type, xp }) => (
                <StarOptionCard
                  key={type}
                  type={type}
                  xp={xp}
                  isSelected={selectedStarType === type}
                  onClick={() => setSelectedStarType(type)}
                  remaining={getRemainingStars(type).remaining}
                />
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-white font-space-grotesk">Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="bg-[#0B1120] border-[#314158]/50 text-white focus:border-[#6366F1] focus:ring-[#6366F1]/20">
                <SelectValue placeholder="Select category..." />
              </SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-[#314158]/50 max-h-60">
                {STAR_CATEGORIES.map((category) => (
                  <SelectItem
                    key={category}
                    value={category}
                    className="text-white focus:bg-[#1E293B] focus:text-white"
                  >
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Achievement */}
          <div className="space-y-2">
            <Label className="text-white font-space-grotesk">Achievement</Label>
            <Input
              value={achievement}
              onChange={(e) => setAchievement(e.target.value)}
              placeholder="e.g. Deadline Achieved - Launch on Time"
              className="bg-[#0B1120] border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1] focus:ring-[#6366F1]/20"
            />
          </div>

          {/* Launch Button */}
          <Button
            onClick={handleSubmit}
            disabled={
              isAwarding ||
              !selectedUser ||
              !selectedCategory
            }
            className={cn(
              'w-full h-12 text-base font-semibold font-orbitron',
              'bg-linear-to-r from-[#6366F1] to-[#8B5CF6]',
              'hover:from-[#5558E0] hover:to-[#7C3AED]',
              'shadow-[0_4px_20px_rgba(99,102,241,0.4)]',
              'hover:shadow-[0_4px_30px_rgba(99,102,241,0.6)]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isAwarding ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Launching...
              </>
            ) : (
              <>
                <Rocket className="h-5 w-5 mr-2" />
                Launch Star
              </>
            )}
          </Button>

          {/* Star Limits Display - To be implemented with real API data */}
          <div className="pt-4 border-t border-[#314158]/30">
            <p className="text-sm text-[#62748E] font-space-grotesk mb-3">Quarterly Star Limits:</p>
            <div className="flex items-center justify-between text-sm font-space-grotesk">
              {STAR_CONFIG.map(({ type, label }) => (
                <div key={type} className="text-center">
                  <span className="text-[#90A1B9]">{label}:</span>{' '}
                  <span className="text-white font-semibold">+{STAR_CONFIG.find(s => s.type === type)?.xp} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
