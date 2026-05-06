'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TaskCard } from '@/components/tasks/task-card';
import { RejectTaskModal } from '@/components/tasks/reject-task-modal';
import { CreateTaskModal } from '@/components/tasks/create-task-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { TASK_STATUS_DISPLAY, type TaskStatus, type TaskPriority } from '@/lib/types';
import { toast } from 'sonner';
import {
  BarChart3,
  AlertTriangle,
  Globe,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  TrendingUp,
  Layers,
  RefreshCw
} from 'lucide-react';
import type { Task } from '@/lib/types';

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1] as [number, number, number, number]
    }
  }
};

export function AdminTasks() {
  const { 
    data, 
    loading, 
    error,
    pendingApprovals,
    allTasks,
    overdueTasks,
    stats,
    approveTask, 
    rejectTask, 
    refetch 
  } = useAdminDashboard();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Calculate system metrics
  const systemMetrics = useMemo(() => {
    if (!stats) return null;
    const total = stats.total || 1;
    return {
      tasksPerUser: stats.total,
      completionRate: Math.round((stats.approved / total) * 100),
      systemHealth: stats.overdue > stats.total * 0.1 ? 'warning' : 'healthy',
      activeTasks: stats.inProgress + stats.submitted,
    };
  }, [stats]);

  // Filter tasks based on search + status + priority
  const filteredTasks = useMemo(() => {
    return allTasks.filter(task => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          task.title.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q) ||
          task.assignedTo?.name?.toLowerCase().includes(q) ||
          task.assignedBy?.name?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allTasks, searchQuery, statusFilter, priorityFilter]);

  // Handle approve
  const handleApprove = async (taskId: string) => {
    const result = await approveTask(taskId);
    if (result.success) {
      toast.success('Task approved & reward granted ⭐');
    } else {
      toast.error(result.error ?? 'Failed to approve task');
    }
  };

  // Handle reject (opens modal)
  const openRejectModal = (task: Task) => {
    setSelectedTask(task);
    setRejectModalOpen(true);
  };

  const handleReject = async (taskId: string, reason: string) => {
    const result = await rejectTask(taskId, reason);
    if (result.success) {
      toast.error('Task rejected');
      setRejectModalOpen(false);
      setSelectedTask(null);
    } else {
      toast.error(result.error ?? 'Failed to reject task');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full bg-[#1E293B]" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 bg-[#1E293B]" />
          ))}
        </div>
        <Skeleton className="h-64 w-full bg-[#1E293B]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">System Error</h3>
        <p className="text-[#90A1B9] max-w-md">{error}</p>
        <Button onClick={refetch} className="mt-4 bg-[#6366F1] hover:bg-[#5558E0]">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button 
          onClick={() => setCreateModalOpen(true)}
          className="bg-linear-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED] text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Task
        </Button>
      </div>

      {/* System Metrics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tasks */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Total Tasks</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {stats?.total?.toLocaleString() ?? 0}
              </p>
            </div>
            <div className="bg-[#6366F1]/20 p-2 rounded-lg">
              <Layers className="h-5 w-5 text-[#6366F1]" />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#90A1B9]">
            {stats?.submitted ?? 0} awaiting review
          </div>
        </Card>

        {/* Completion Rate */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Completion Rate</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {systemMetrics?.completionRate ?? 0}%
              </p>
            </div>
            <div className="bg-[#22C55E]/20 p-2 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#22C55E]">
            {stats?.approved ?? 0} completed
          </div>
        </Card>

        {/* System Health */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">System Health</p>
              <p className={cn(
                "text-2xl font-bold font-orbitron mt-1",
                systemMetrics?.systemHealth === 'healthy' ? 'text-[#22C55E]' : 'text-[#F59E0B]'
              )}>
                {systemMetrics?.systemHealth === 'healthy' ? 'Healthy' : 'Warning'}
              </p>
            </div>
            <div className={cn(
              "p-2 rounded-lg",
              systemMetrics?.systemHealth === 'healthy' ? 'bg-[#22C55E]/20' : 'bg-[#F59E0B]/20'
            )}>
              <Globe className={cn(
                "h-5 w-5",
                systemMetrics?.systemHealth === 'healthy' ? 'text-[#22C55E]' : 'text-[#F59E0B]'
              )} />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#90A1B9]">
            {stats?.overdue ?? 0} overdue tasks
          </div>
        </Card>

        {/* Active Tasks */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Active Tasks</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {systemMetrics?.activeTasks ?? 0}
              </p>
            </div>
            <div className="bg-[#F59E0B]/20 p-2 rounded-lg">
              <TrendingUp className="h-5 w-5 text-[#F59E0B]" />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#90A1B9]">
            In progress + submitted
          </div>
        </Card>
      </motion.div>

      {/* Main Content */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-2">
            <TabsList className="flex flex-wrap items-center gap-2 h-auto bg-transparent p-0 border-0 w-full">
              <TabsTrigger
                value="overview"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">Analytics</span>
              </TabsTrigger>
              <TabsTrigger
                value="all-tasks"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <Layers className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">All Tasks</span>
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-white/10 text-slate-300">
                  {stats?.total ?? 0}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="pending"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <Clock className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">Pending</span>
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-white/10 text-slate-300">
                  {pendingApprovals.length}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="overdue"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <AlertTriangle className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">Overdue</span>
                {overdueTasks.length > 0 && (
                  <span className="min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-red-500/20 text-red-300">
                    {overdueTasks.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 font-orbitron">Status Distribution</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {(['ASSIGNED', 'IN_PROGRESS', 'SUBMITTED', 'APPROVED', 'REJECTED'] as TaskStatus[]).map((status) => {
                  const display = TASK_STATUS_DISPLAY[status];
                  const count = allTasks.filter(t => t.status === status).length;
                  const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <div key={status} className="text-center p-4 rounded-xl bg-[#1E293B]/50 border border-[#314158]/30 hover:border-[#6366F1]/50 transition-colors">
                      <div className="text-2xl font-bold font-orbitron" style={{ color: display?.color || '#fff' }}>{count}</div>
                      <p className="text-sm text-[#62748E] mt-1">{display?.label || status}</p>
                      <p className="text-xs text-[#90A1B9] mt-1">{pct}%</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          {/* All Tasks Tab */}
          <TabsContent value="all-tasks" className="mt-6 space-y-4">
            {/* Filters */}
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
                  <Input
                    type="search"
                    placeholder="Search all tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-[#0B1120]/50 border-[#314158]/50 text-white placeholder:text-[#62748E]"
                  />
                </div>

                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v as TaskStatus | 'all')}
                >
                  <SelectTrigger className="w-full md:w-[150px] bg-[#0B1120]/50 border-[#314158]/50 text-white">
                    <Filter className="h-4 w-4 mr-2 text-[#62748E]" />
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

                <Select
                  value={priorityFilter}
                  onValueChange={(v) => setPriorityFilter(v as TaskPriority | 'all')}
                >
                  <SelectTrigger className="w-full md:w-[150px] bg-[#0B1120]/50 border-[#314158]/50 text-white">
                    <AlertTriangle className="h-4 w-4 mr-2 text-[#62748E]" />
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0B1120] border-[#314158]/50">
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Tasks List */}
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <div className="space-y-3">
                {filteredTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <Layers className="h-12 w-12 text-[#62748E] mx-auto mb-4" />
                    <p className="text-white font-medium">No tasks found</p>
                    <p className="text-[#62748E] text-sm">Try adjusting your filters</p>
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <TaskCard 
                      key={task.id}
                      task={task}
                      showActions={task.status === 'SUBMITTED' || task.status === 'PENDING_APPROVAL'}
                      onApprove={() => handleApprove(task.id)}
                      onReject={() => openRejectModal(task)}
                    />
                  ))
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Pending Approvals Tab */}
          <TabsContent value="pending" className="mt-6">
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white font-orbitron">Pending Approvals</h3>
                <Badge className="bg-[#6366F1]">
                  {pendingApprovals.length} awaiting review
                </Badge>
              </div>
              
              {pendingApprovals.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-[#22C55E] mx-auto mb-4" />
                  <p className="text-white font-medium">No pending approvals</p>
                  <p className="text-[#62748E] text-sm">All submitted tasks have been reviewed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                      showActions
                      onApprove={() => handleApprove(task.id)}
                      onReject={() => openRejectModal(task)}
                    />
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Overdue Tab */}
          <TabsContent value="overdue" className="mt-6">
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white font-orbitron">Overdue Tasks</h3>
                <Badge variant="destructive">
                  {overdueTasks.length} tasks past deadline
                </Badge>
              </div>
              
              {overdueTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-[#22C55E] mx-auto mb-4" />
                  <p className="text-white font-medium">No overdue tasks</p>
                  <p className="text-[#62748E] text-sm">All tasks are on schedule</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {overdueTasks.map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                      showActions={task.status === 'SUBMITTED' || task.status === 'PENDING_APPROVAL'}
                      onApprove={() => handleApprove(task.id)}
                      onReject={() => openRejectModal(task)}
                    />
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={() => {
          setCreateModalOpen(false);
          refetch();
        }}
      />

      <RejectTaskModal
        open={rejectModalOpen}
        onOpenChange={setRejectModalOpen}
        task={selectedTask}
        onReject={handleReject}
      />
    </div>
  );
}

export default AdminTasks;
