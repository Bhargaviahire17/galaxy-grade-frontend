'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TaskCard } from '@/components/tasks/task-card';
import { CreateTaskModal } from '@/components/tasks/create-task-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { TASK_STATUS_DISPLAY, TASK_PRIORITY_DISPLAY, type TaskStatus, type TaskPriority } from '@/lib/types';
import {
  BarChart3,
  AlertTriangle,
  Users,
  Globe,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Layers,
  MoreHorizontal,
  Trash2,
  RefreshCw
} from 'lucide-react';
import type { Task } from '@/lib/types';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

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
    filters,
    setFilters,
    approveTask, 
    rejectTask, 
    createTask,
    updateTask,
    deleteTask,
    bulkAssignTasks,
    refetch 
  } = useAdminDashboard();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);

  // Calculate system metrics
  const systemMetrics = useMemo(() => {
    const { tenantAnalytics, stats } = data;
    if (!tenantAnalytics || !stats) return null;

    const totalUsers = data.orgTree?.users?.length || 1;
    const tasksPerUser = Math.round(stats.total / totalUsers);

    return {
      tasksPerUser,
      completionRate: stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0,
      systemHealth: stats.overdue > stats.total * 0.1 ? 'warning' : 'healthy',
      activeTasks: stats.inProgress + stats.submitted,
      totalUsers
    };
  }, [data]);

  // Filter tasks based on search
  const filteredTasks = useMemo(() => {
    if (!searchQuery) return data.allTasks;
    
    const query = searchQuery.toLowerCase();
    return data.allTasks.filter(task => 
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.assignedTo?.name?.toLowerCase().includes(query) ||
      task.assignedBy?.name?.toLowerCase().includes(query)
    );
  }, [data.allTasks, searchQuery]);

  // Handle bulk selection
  const toggleTaskSelection = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    for (const taskId of selectedTasks) {
      await deleteTask(taskId);
    }
    setSelectedTasks([]);
  };

  // Apply filters
  const handleStatusFilter = (status: TaskStatus | 'all') => {
    setFilters({ status: status === 'all' ? undefined : status });
  };

  const handlePriorityFilter = (priority: TaskPriority | 'all') => {
    setFilters({ priority: priority === 'all' ? undefined : priority });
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
                {data.stats?.total?.toLocaleString() ?? 0}
              </p>
            </div>
            <div className="bg-[#6366F1]/20 p-2 rounded-lg">
              <Layers className="h-5 w-5 text-[#6366F1]" />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#90A1B9]">
            {systemMetrics?.tasksPerUser} per user avg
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
            {data.stats?.approved ?? 0} completed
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
            {data.stats?.overdue ?? 0} overdue tasks
          </div>
        </Card>

        {/* Active Users */}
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
          <TabsList className="w-full flex-wrap h-auto bg-[#0B1120]/50 p-1 border border-[#314158]/50">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-[#6366F1] data-[state=active]:text-white text-[#62748E]"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="all-tasks"
              className="data-[state=active]:bg-[#6366F1] data-[state=active]:text-white text-[#62748E]"
            >
              <Layers className="h-4 w-4 mr-2" />
              All Tasks
              <Badge className="ml-2 h-5 px-1.5 bg-[#1E293B] text-[#90A1B9]">
                {data.stats?.total ?? 0}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="pending"
              className="data-[state=active]:bg-[#6366F1] data-[state=active]:text-white text-[#62748E]"
            >
              <Clock className="h-4 w-4 mr-2" />
              Pending
              <Badge className="ml-2 h-5 px-1.5 bg-[#1E293B] text-[#90A1B9]">
                {data.pendingApprovals.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="overdue"
              className="data-[state=active]:bg-[#6366F1] data-[state=active]:text-white text-[#62748E]"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Overdue
              {data.overdueTasks.length > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 px-1.5">
                  {data.overdueTasks.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            {/* Status Distribution */}
            {data.tenantAnalytics?.statusDistribution && (
              <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4 font-orbitron">Status Distribution</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {data.tenantAnalytics.statusDistribution.map((item) => {
                    const display = TASK_STATUS_DISPLAY[item.status as keyof typeof TASK_STATUS_DISPLAY];
                    return (
                      <div 
                        key={item.status} 
                        className="text-center p-4 rounded-xl bg-[#1E293B]/50 border border-[#314158]/30 hover:border-[#6366F1]/50 transition-colors"
                      >
                        <div 
                          className="text-2xl font-bold font-orbitron"
                          style={{ color: display?.color || '#fff' }}
                        >
                          {item.count}
                        </div>
                        <p className="text-sm text-[#62748E] mt-1">{display?.label || item.status}</p>
                        <p className="text-xs text-[#90A1B9] mt-1">{item.percentage}%</p>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Priority Distribution */}
            {data.tenantAnalytics?.priorityDistribution && (
              <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4 font-orbitron">Priority Distribution</h3>
                <div className="space-y-4">
                  {data.tenantAnalytics.priorityDistribution.map((item) => {
                    const display = TASK_PRIORITY_DISPLAY[item.priority as keyof typeof TASK_PRIORITY_DISPLAY];
                    const total = data.tenantAnalytics?.priorityDistribution.reduce((sum, p) => sum + p.count, 0) || 1;
                    const percentage = Math.round((item.count / total) * 100);
                    
                    return (
                      <div key={item.priority} className="flex items-center gap-4">
                        <div className="w-24 text-sm text-[#90A1B9]">{display?.label || item.priority}</div>
                        <div className="flex-1 h-8 bg-[#1E293B] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: display?.color || '#6366F1' }}
                          />
                        </div>
                        <div className="w-20 text-right">
                          <span className="text-white font-medium">{item.count}</span>
                          <span className="text-[#62748E] text-sm ml-2">({percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Level Distribution */}
            {data.levelDistribution.length > 0 && (
              <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4 font-orbitron">Organization Level Distribution</h3>
                <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                  {data.levelDistribution.map((item) => (
                    <div 
                      key={item.level}
                      className="text-center p-3 rounded-lg bg-[#1E293B]/50 border border-[#314158]/30"
                    >
                      <div className="text-xl font-bold text-[#6366F1] font-orbitron">{item.level}</div>
                      <div className="text-xs text-[#62748E] mt-1">{item.count} users</div>
                      <div className="text-xs text-[#90A1B9]">{item.percentage}%</div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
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
                  value={filters.status || 'all'}
                  onValueChange={(v) => handleStatusFilter(v as TaskStatus | 'all')}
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
                  value={filters.priority || 'all'}
                  onValueChange={(v) => handlePriorityFilter(v as TaskPriority | 'all')}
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

                {selectedTasks.length > 0 && (
                  <Button 
                    variant="destructive" 
                    onClick={handleBulkDelete}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete ({selectedTasks.length})
                  </Button>
                )}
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
                    <div key={task.id} className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedTasks.includes(task.id)}
                        onChange={() => toggleTaskSelection(task.id)}
                        className="mt-4 w-4 h-4 rounded border-[#314158] bg-[#0B1120] text-[#6366F1] focus:ring-[#6366F1]"
                      />
                      <div className="flex-1">
                        <TaskCard 
                          task={task}
                          showActions={task.status === 'SUBMITTED'}
                          onApprove={() => approveTask(task.id)}
                          onReject={() => rejectTask(task.id, 'Rejected by admin')}
                        />
                      </div>
                    </div>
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
                  {data.pendingApprovals.length} awaiting review
                </Badge>
              </div>
              
              {data.pendingApprovals.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-[#22C55E] mx-auto mb-4" />
                  <p className="text-white font-medium">No pending approvals</p>
                  <p className="text-[#62748E] text-sm">All submitted tasks have been reviewed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.pendingApprovals.map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                      showActions
                      onApprove={() => approveTask(task.id)}
                      onReject={() => rejectTask(task.id, 'Rejected by admin')}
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
                  {data.overdueTasks.length} tasks past deadline
                </Badge>
              </div>
              
              {data.overdueTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-[#22C55E] mx-auto mb-4" />
                  <p className="text-white font-medium">No overdue tasks</p>
                  <p className="text-[#62748E] text-sm">All tasks are on schedule</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.overdueTasks.map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                      showActions={task.status === 'SUBMITTED'}
                      onApprove={() => approveTask(task.id)}
                      onReject={() => rejectTask(task.id, 'Rejected by admin')}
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
    </div>
  );
}

export default AdminTasks;
