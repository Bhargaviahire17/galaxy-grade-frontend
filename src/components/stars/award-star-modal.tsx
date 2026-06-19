'use client';

import { useState } from 'react';
import { mutate } from 'swr';
import { STAR_CAPACITY_KEY } from '@/components/dashboard/star-capacity-card';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Star, Send, Sparkles, User } from 'lucide-react';
import type { StarType, User as UserType } from '@/lib/types';

interface AwardStarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { to_user_id: string; type: StarType; reason: string }) => Promise<void>;
  users?: UserType[];
  preselectedUser?: UserType;
}

const starTypes: { value: StarType; label: string; description: string; color: string; xp: number }[] = [
  {
    value: 'silver',
    label: 'Silver Star',
    description: 'For good work and effort',
    color: 'star-silver',
    xp: 50,
  },
  {
    value: 'gold',
    label: 'Gold Star',
    description: 'For exceptional performance',
    color: 'star-gold',
    xp: 100,
  },
  {
    value: 'platinum',
    label: 'Platinum Star',
    description: 'For outstanding achievement',
    color: 'star-platinum',
    xp: 200,
  },
];

export function AwardStarModal({
  open,
  onOpenChange,
  onSubmit,
  users = [],
  preselectedUser,
}: AwardStarModalProps) {
  const [selectedUser, setSelectedUser] = useState<string>(preselectedUser?.id || '');
  const [selectedType, setSelectedType] = useState<StarType>('gold');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !reason.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        to_user_id: selectedUser,
        type: selectedType,
        reason: reason.trim(),
      });
      mutate(STAR_CAPACITY_KEY);
      onOpenChange(false);
      setSelectedUser(preselectedUser?.id || '');
      setSelectedType('gold');
      setReason('');
    } catch (error) {
      console.error('Failed to award star:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedStarType = starTypes.find((s) => s.value === selectedType)!;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--star-gold)]" />
            Award a Star
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Recognize a team member&apos;s great work by awarding them a star!
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Selection */}
          {!preselectedUser && (
            <div className="space-y-2">
              <Label className="text-foreground flex items-center gap-1">
                <User className="h-3 w-3" />
                Select Recipient
              </Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger className="bg-secondary/50 border-border">
                  <SelectValue placeholder="Choose a team member" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {users.length > 0 ? (
                    users.map((user) => (
                      <SelectItem key={user.id} value={user.id} className="text-foreground">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-5 w-5">
                            <AvatarImage src={user.avatar_url} alt={user.name} />
                            <AvatarFallback className="text-[8px] bg-primary/10 text-primary">
                              {user.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          {user.name}
                        </div>
                      </SelectItem>
                    ))
                  ) : (
                    <>
                      <SelectItem value="1">John Explorer</SelectItem>
                      <SelectItem value="2">Sarah Nova</SelectItem>
                      <SelectItem value="3">Mike Cosmos</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Show preselected user */}
          {preselectedUser && (
            <div className="p-4 rounded-lg bg-secondary/30 flex items-center gap-3">
              <Avatar className="h-10 w-10 border-2 border-primary/30">
                <AvatarImage src={preselectedUser.avatar_url} alt={preselectedUser.name} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {preselectedUser.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{preselectedUser.name}</p>
                <p className="text-sm text-muted-foreground">
                  Level {preselectedUser.level} • {preselectedUser.grade}
                </p>
              </div>
            </div>
          )}

          {/* Star Type Selection */}
          <div className="space-y-3">
            <Label className="text-foreground">Select Star Type</Label>
            <div className="grid grid-cols-3 gap-3">
              {starTypes.map((star) => (
                <button
                  key={star.value}
                  type="button"
                  onClick={() => setSelectedType(star.value)}
                  className={cn(
                    'p-4 rounded-lg border-2 transition-all text-center',
                    selectedType === star.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-secondary/30 hover:border-primary/50'
                  )}
                >
                  <Star
                    className={cn('h-8 w-8 mx-auto mb-2', star.color)}
                    fill="currentColor"
                  />
                  <p className="text-sm font-medium text-foreground">{star.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">+{star.xp} XP</p>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {selectedStarType.description}
            </p>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-foreground">
              Recognition Message <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="Describe why they deserve this recognition..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              required
              className="bg-secondary/50 border-border focus:border-primary resize-none"
            />
            <p className="text-xs text-muted-foreground">
              This message will be visible to the recipient and appear in the activity feed.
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
              disabled={isSubmitting || !selectedUser || !reason.trim()}
              className="bg-gradient-to-r from-[var(--star-gold)] to-[var(--galaxy-pink)] hover:opacity-90 text-white"
            >
              {isSubmitting ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Awarding...
                </>
              ) : (
                <>
                  <Star className="mr-2 h-4 w-4" fill="currentColor" />
                  Award Star
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AwardStarModal;
