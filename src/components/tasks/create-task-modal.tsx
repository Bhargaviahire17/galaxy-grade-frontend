'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Plus, Calendar, User } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import usersApi from '@/lib/api/users';
import { leadTaskApi, headTaskApi, adminTaskApi } from '@/services/task.service';
import type { User as UserType } from '@/lib/types';
import { toast } from 'sonner';

interface CreateTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateTaskData {
  title: string;
  description: string;
  assignedToId: string;
  deadline: string;
}

export function CreateTaskModal({ open, onOpenChange, onSuccess }: CreateTaskModalProps) {
  const user = useAuthStore((s) => s.user);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [teamMembers, setTeamMembers] = useState<UserType[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [formData, setFormData] = useState<CreateTaskData>({
    title: '',
    description: '',
    assignedToId: '',
    deadline: '',
  });

  // Fetch assignable team members when modal opens
  useEffect(() => {
    if (!open || !user) return;

    const fetchMembers = async () => {
      setLoadingMembers(true);
      try {
        const { data, error } = await usersApi.getAssignableUsers();
        console.log('Assignable Users:', data, error);
        if (!error && data) {
          setTeamMembers(Array.isArray(data) ? data : []);
        }
      } catch {
        // silently fail
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [open, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assignedToId) {
      toast.error('Please select a team member to assign this task');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        assignedToId: formData.assignedToId,
        deadline: formData.deadline || undefined,
      };

      let result;
      if (user?.role === 'LEAD') {
        result = await leadTaskApi.createTask(payload as any);
      } else if (user?.role === 'HEAD') {
        result = await headTaskApi.createTask(payload as any);
      } else {
        result = await adminTaskApi.createTask(payload as any);
      }

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success('Task created successfully');
      onOpenChange(false);
      onSuccess?.();
      setFormData({ title: '', description: '', assignedToId: '', deadline: '' });
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] bg-[#0F172A] border-[#314158]/50 text-white p-6 md:p-8">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-white flex items-center gap-2 text-lg">
            <Plus className="h-5 w-5 text-[#6366F1]" />
            Create New Task
          </DialogTitle>
          <DialogDescription className="text-[#90A1B9] text-sm">
            Assign a quest to your team member.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm text-muted-foreground">Task Title *</Label>
              <Input
                id="title"
                placeholder="Enter task title..."
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                required
                className="h-11 bg-[#1E293B] border-[#314158] text-white placeholder:text-[#62748E] focus:border-[#6366F1]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm text-muted-foreground">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the task..."
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                className="min-h-[100px] bg-[#1E293B] border-[#314158] text-white placeholder:text-[#62748E] focus:border-[#6366F1] resize-none"
              />
            </div>
          </div>

          {/* Section 2: Assignment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                Assign To *
              </Label>
              <Select
                value={formData.assignedToId}
                onValueChange={(v) => setFormData((p) => ({ ...p, assignedToId: v }))}
                disabled={loadingMembers}
              >
                <SelectTrigger className="h-11 bg-[#1E293B] border-[#314158] text-white">
                  <SelectValue placeholder={loadingMembers ? 'Loading...' : 'Select member'} />
                </SelectTrigger>
                <SelectContent className="bg-[#0F172A] border-[#314158]">
                  {teamMembers.length === 0 && !loadingMembers && (
                    <SelectItem value="_none" disabled className="text-[#62748E]">
                      No team members found
                    </SelectItem>
                  )}
                  {teamMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id} className="text-white hover:bg-[#1E293B]">
                      {member.name} ({member.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deadline" className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Due Date
                <span className="text-[#62748E] text-xs font-normal">(optional)</span>
              </Label>
              <Input
                id="deadline"
                type="date"
                min={today}
                value={formData.deadline}
                onChange={(e) => setFormData((p) => ({ ...p, deadline: e.target.value }))}
                className="h-11 bg-[#1E293B] border-[#314158] text-white focus:border-[#6366F1]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#314158]/50">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-[#314158] text-[#90A1B9] hover:bg-[#1E293B] hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !formData.title || !formData.assignedToId}
              className="bg-[#6366F1] hover:bg-[#5558E3] text-white"
            >
              {isSubmitting ? (
                <><Spinner className="mr-2 h-4 w-4" />Creating...</>
              ) : (
                <><Plus className="mr-2 h-4 w-4" />Create Task</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateTaskModal;
