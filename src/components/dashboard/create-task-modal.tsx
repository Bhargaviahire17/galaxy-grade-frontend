'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ClipboardList, AlertCircle } from 'lucide-react';
import { tasksApi } from '@/lib/api/tasks';
import { usersApi } from '@/lib/api/users';
import { mutate } from 'swr';
import { LEAD_DASHBOARD_KEY, PENDING_APPROVALS_KEY, TEAM_TASKS_KEY } from '@/hooks/useLeadDashboard';
import useSWR from 'swr';
import type { User } from '@/lib/types';
import { toast } from 'sonner';

interface CreateTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const EMPTY = {
  title: '',
  description: '',
  assignedTo: '',
  priority: 'medium' as const,
  dueDate: '',
};

export function CreateTaskModal({ open, onOpenChange }: CreateTaskModalProps) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: assignableUsers = [] } = useSWR<User[]>(
    open ? 'assignable-users' : null,
    async () => {
      const res = await usersApi.getAssignableUsers();
      return res.data ?? [];
    },
    { revalidateOnFocus: false }
  );

  const set = (k: keyof typeof EMPTY) => (val: string) =>
    setForm((p) => ({ ...p, [k]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.title.trim()) return setError('Title is required');
    if (!form.assignedTo) return setError('Please select an employee');
    if (!form.dueDate) return setError('Due date is required');

    setLoading(true);
    try {
      const res = await tasksApi.createTask({
        title: form.title.trim(),
        description: form.description.trim(),
        assignedToId: form.assignedTo,
        deadline: form.dueDate,
      } as any);

      if (res.error) {
        setError(res.error);
        return;
      }

      toast.success('Task created successfully');
      setForm(EMPTY);
      onOpenChange(false);

      // Refresh all lead dashboard caches
      mutate(LEAD_DASHBOARD_KEY);
      mutate(TEAM_TASKS_KEY);
      mutate(PENDING_APPROVALS_KEY);
    } catch (err: any) {
      setError(err.message ?? 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0B1120] border-[#314158]/60 text-white max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/30">
              <ClipboardList className="h-5 w-5 text-[#22C55E]" />
            </div>
            <DialogTitle className="text-lg font-semibold font-orbitron">Create Task</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-[#90A1B9] uppercase tracking-wide">Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => set('title')(e.target.value)}
              placeholder="Task title..."
              className="bg-[#0D1829]/80 border-[#314158]/60 text-white placeholder:text-[#3D5068] focus-visible:border-[#6366F1]/60"
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-[#90A1B9] uppercase tracking-wide">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => set('description')(e.target.value)}
              placeholder="Task description..."
              rows={3}
              className="bg-[#0D1829]/80 border-[#314158]/60 text-white placeholder:text-[#3D5068] focus-visible:border-[#6366F1]/60 resize-none"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-[#90A1B9] uppercase tracking-wide">Assign To *</Label>
              <Select value={form.assignedTo} onValueChange={set('assignedTo')} disabled={loading}>
                <SelectTrigger className="bg-[#0D1829]/80 border-[#314158]/60 text-white focus:border-[#6366F1]/60">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent className="bg-[#0D1829] border-[#314158]/60">
                  {assignableUsers.map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-white hover:bg-[#1E293B] focus:bg-[#1E293B]">
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#90A1B9] uppercase tracking-wide">Priority</Label>
              <Select value={form.priority} onValueChange={set('priority')} disabled={loading}>
                <SelectTrigger className="bg-[#0D1829]/80 border-[#314158]/60 text-white focus:border-[#6366F1]/60">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0D1829] border-[#314158]/60">
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value} className="text-white hover:bg-[#1E293B] focus:bg-[#1E293B]">
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-[#90A1B9] uppercase tracking-wide">Due Date *</Label>
            <Input
              type="date"
              value={form.dueDate}
              onChange={(e) => set('dueDate')(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="bg-[#0D1829]/80 border-[#314158]/60 text-white focus-visible:border-[#6366F1]/60 [color-scheme:dark]"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="border-[#314158] text-[#90A1B9] hover:bg-[#1E293B] hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#22C55E] hover:bg-[#16A34A] text-white"
            >
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Creating…</> : 'Create Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
