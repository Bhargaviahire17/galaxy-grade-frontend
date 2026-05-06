'use client';

import { useState, useMemo, useEffect } from 'react';
import useSWR, { mutate } from 'swr';
import { useAuthStore } from '@/stores/auth.store';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateTaskModal } from '@/components/tasks/create-task-modal';
import { RewardTaskModal, type RewardData } from '@/components/tasks/reward-task-modal';
import { taskService } from '@/services/task.service';
import { TASK_STATUS_DISPLAY, TASK_PRIORITY_DISPLAY, type Task, type TaskStatus, type TaskPriority } from '@/lib/types';
import {
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  Rocket
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskStats {
  total: number;
  active: number;
  overdue: number;
  completionRate: number;
}

const SWR_CONFIG = {
  dedupingInterval: 30000,
  revalidateOnFocus: false,
  shouldRetryOnError: false,
};

export function AdminTasksRefactored() {
  const token = useAuthStore((state) => state.token);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [pendingApproveTaskId, setPendingApproveTaskId] = useState<string | null>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');

  // Debounced search query
  const debouncedSearch = useDebounce(searchQuery, 500);

  // SWR Key based on filters
  const swrKey = token 
    ? [`/tasks/admin`, statusFilter, priorityFilter, debouncedSearch, assigneeFilter] 
    : null;

  // SWR fetcher
  const { data: response, error: swrError, isLoading: loading, mutate: localMutate } = useSWR(
    swrKey,
    async () => {
      const filters: any = { limit: 1000 };
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (priorityFilter !== 'all') filters.priority = priorityFilter;
      if (debouncedSearch) filters.search = debouncedSearch;
      if (assigneeFilter !== 'all') filters.assignedToId = assigneeFilter;
      
      console.log('🚀 [AdminTasks] Fetching tasks with filters:', filters);
      return taskService.admin.getAllTasks(filters);
    },
    SWR_CONFIG
  );

  const tasks = useMemo(() => response?.data?.tasks || [], [response]);
  const error = swrError?.message || response?.error || null;

  // Calculate stats from tasks
  const stats = useMemo<TaskStats>(() => {
    const total = tasks.length;
    const active = tasks.filter(t => 
      t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS' || t.status === 'SUBMITTED'
    ).length;
    const overdue = tasks.filter(t => {
      if (!t.deadline) return false;
      return new Date(t.deadline) < new Date() && t.status !== 'APPROVED' && t.status !== 'REJECTED';
    }).length;
    const completed = tasks.filter(t => t.status === 'APPROVED').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, active, overdue, completionRate };
  }, [tasks]);

  const handleUpdateStatus = async (taskId: string, status: TaskStatus) => {
    try {
      if (status === 'APPROVED') {
        const task = tasks.find(t => t.id === taskId) ?? null;
        setPendingApproveTaskId(taskId);
        setRewardModalOpen(true);
        return;
      } else if (status === 'REJECTED') {
        await taskService.admin.rejectTask(taskId, 'Status updated by admin');
      }
      localMutate();
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const handleRewardApprove = async (taskId: string, reward: RewardData) => {
    const result = await taskService.admin.approveTask(taskId, reward);
    if (result.error) throw new Error(result.error);
    setPendingApproveTaskId(null);
    localMutate();
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await taskService.admin.deleteTask(taskId);
      localMutate();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    await taskService.admin.createTask({
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority.toUpperCase() as TaskPriority,
      deadline: taskData.due_date,
      assignedToId: taskData.assigned_to
    });
    localMutate();
  };

  const uniqueAssignees = useMemo(() => {
    const assignees = new Map<string, string>();
    tasks.forEach(task => {
      if (task.assignedTo) {
        assignees.set(task.assignedTo.id, task.assignedTo.name);
      }
    });
    return Array.from(assignees.entries()).map(([id, name]) => ({ id, name }));
  }, [tasks]);

  if (!loading && tasks.length === 0 && statusFilter === 'all' && !debouncedSearch) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-[#6366F1]/10 flex items-center justify-center mb-4">
          <Rocket className="w-8 h-8 text-[#6366F1]" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">🚀 No tasks yet. Create your first mission.</h3>
        <p className="text-[#90A1B9] max-w-md mb-4">
          Start managing your team&apos;s tasks by creating the first one.
        </p>
        <Button 
          onClick={() => setCreateModalOpen(true)}
          className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED]"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Task
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-orbitron">Task Management</h1>
          <p className="text-[#90A1B9]">Real-time task control center</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => localMutate()}
            variant="outline"
            className="border-[#314158] text-[#90A1B9] hover:bg-[#1E293B]"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => setCreateModalOpen(true)}
            className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED]"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Task
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Total Tasks</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {loading && !tasks.length ? <Skeleton className="h-8 w-16 bg-[#1E293B]" /> : stats.total}
              </p>
            </div>
            <div className="bg-[#6366F1]/20 p-2 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-[#6366F1]" />
            </div>
          </div>
        </Card>

        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Active Tasks</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {loading && !tasks.length ? <Skeleton className="h-8 w-16 bg-[#1E293B]" /> : stats.active}
              </p>
            </div>
            <div className="bg-[#F59E0B]/20 p-2 rounded-lg">
              <Clock className="h-5 w-5 text-[#F59E0B]" />
            </div>
          </div>
        </Card>

        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Overdue Tasks</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {loading && !tasks.length ? <Skeleton className="h-8 w-16 bg-[#1E293B]" /> : stats.overdue}
              </p>
            </div>
            <div className="bg-[#EF4444]/20 p-2 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-[#EF4444]" />
            </div>
          </div>
        </Card>

        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Completion %</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {loading && !tasks.length ? <Skeleton className="h-8 w-16 bg-[#1E293B]" /> : `${stats.completionRate}%`}
              </p>
            </div>
            <div className="bg-[#22C55E]/20 p-2 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
            <Input
              type="search"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-[#0B1120]/50 border-[#314158]/50 text-white"
            />
          </div>

          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TaskStatus | 'all')}>
            <SelectTrigger className="bg-[#0B1120]/50 border-[#314158]/50 text-white">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-[#0B1120] border-[#314158]/50">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="ASSIGNED">Assigned</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="SUBMITTED">Submitted</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as TaskPriority | 'all')}>
            <SelectTrigger className="bg-[#0B1120]/50 border-[#314158]/50 text-white">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent className="bg-[#0B1120] border-[#314158]/50">
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
            </SelectContent>
          </Select>

          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="bg-[#0B1120]/50 border-[#314158]/50 text-white">
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent className="bg-[#0B1120] border-[#314158]/50">
              <SelectItem value="all">All Assignees</SelectItem>
              {uniqueAssignees.map(assignee => (
                <SelectItem key={assignee.id} value={assignee.id}>
                  {assignee.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Task Table */}
      <Card className="bg-[#0B1120]/60 border-[#314158]/50">
        {loading && !tasks.length ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 bg-[#1E293B]" />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <p className="text-white font-medium mb-2">Error loading tasks</p>
            <p className="text-[#90A1B9] text-sm">{error}</p>
            <Button onClick={() => localMutate()} className="mt-4 bg-[#6366F1] hover:bg-[#5558E0]">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-[#90A1B9]">No tasks found matching your filters</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-[#314158]/50 hover:bg-transparent">
                <TableHead className="text-[#62748E]">Task Name</TableHead>
                <TableHead className="text-[#62748E]">Assigned User</TableHead>
                <TableHead className="text-[#62748E]">Priority</TableHead>
                <TableHead className="text-[#62748E]">Status</TableHead>
                <TableHead className="text-[#62748E]">Due Date</TableHead>
                <TableHead className="text-[#62748E] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => {
                const isOverdue = task.deadline && new Date(task.deadline) < new Date() && 
                  task.status !== 'APPROVED' && task.status !== 'REJECTED';
                
                return (
                  <TableRow key={task.id} className="border-[#314158]/50 hover:bg-[#1E293B]/30">
                    <TableCell className="font-medium text-white">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-[#62748E] truncate max-w-xs">{task.description}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-[#90A1B9]">
                      {task.assignedTo?.name || 'Unassigned'}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={cn("text-xs")}
                        style={{ 
                           //@ts-ignore
                          backgroundColor: `${TASK_PRIORITY_DISPLAY[task.priority]?.color}20`,
                           //@ts-ignore
                          color: TASK_PRIORITY_DISPLAY[task.priority]?.color,
                           //@ts-ignore
                          border: `1px solid ${TASK_PRIORITY_DISPLAY[task.priority]?.color}40`
                        }}
                      >
                         {/* @ts-ignore */}
                        {TASK_PRIORITY_DISPLAY[task.priority]?.label || task.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={cn("text-xs")}
                        style={{ 
                           //@ts-ignore
                          backgroundColor: `${TASK_STATUS_DISPLAY[task.status]?.color}20`,
                           //@ts-ignore
                          color: TASK_STATUS_DISPLAY[task.status]?.color,
                           //@ts-ignore
                          border: `1px solid ${TASK_STATUS_DISPLAY[task.status]?.color}40`
                        }}
                      >
                         {/* @ts-ignore */}
                        {TASK_STATUS_DISPLAY[task.status]?.label || task.status}
                      </Badge>
                    </TableCell>
                    <TableCell className={cn("text-[#90A1B9]", isOverdue && "text-red-400")}>
                      {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No deadline'}
                      {isOverdue && <span className="ml-2 text-xs">(Overdue)</span>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {task.status === 'SUBMITTED' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleUpdateStatus(task.id, 'APPROVED')}
                              className="bg-[#22C55E]/20 hover:bg-[#22C55E]/30 text-[#22C55E] border-[#22C55E]/40"
                              variant="outline"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleUpdateStatus(task.id, 'REJECTED')}
                              className="bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-[#EF4444] border-[#EF4444]/40"
                              variant="outline"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          onClick={() => handleDeleteTask(task.id)}
                          className="bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-[#EF4444] border-[#EF4444]/40"
                          variant="outline"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <CreateTaskModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateTask}
      />

      <RewardTaskModal
        open={rewardModalOpen}
        onOpenChange={setRewardModalOpen}
        task={tasks.find(t => t.id === pendingApproveTaskId) ?? null}
        onApprove={handleRewardApprove}
      />
    </div>
  );
}

export default AdminTasksRefactored;
