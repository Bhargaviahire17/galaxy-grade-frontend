'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskCard } from '@/components/tasks/task-card';
import { RejectTaskModal } from '@/components/tasks/reject-task-modal';
import { RewardTaskModal, type RewardData } from '@/components/tasks/reward-task-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useHeadDashboard } from '@/hooks/useHeadDashboard';
import { TASK_STATUS_DISPLAY } from '@/lib/types';
import type { TaskStatus } from '@/lib/types';
import { toast } from 'sonner';
import { headTaskApi } from '@/services/task.service';
import {
  BarChart3,
  AlertTriangle,
  Users,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowUpRight
} from 'lucide-react';
import type { Task } from '@/lib/types';

// Animation variants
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

export function HeadTasks() {
  const { data, loading, error, approveTask, rejectTask, refetch } = useHeadDashboard();
  
  // Safe array fallbacks
  const delayedTasks = Array.isArray(data?.delayedTasks) ? data.delayedTasks : [];
  const pendingApprovals = Array.isArray(data?.pendingApprovals) ? data.pendingApprovals : [];
  const rejectedTasks = Array.isArray(data?.rejectedTasks) ? data.rejectedTasks : [];
  const workloadByStatus = Array.isArray(data?.workloadByStatus) ? data.workloadByStatus : [];
  const teamPerformance = Array.isArray(data?.teamPerformance) ? data.teamPerformance : [];
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);

  // Calculate metrics
  const metrics = useMemo(() => {
    const { stats, workloadByStatus } = data;
    if (!stats) return null;

    const completionRate = stats.total > 0 
      ? Math.round((stats.approved / stats.total) * 100) 
      : 0;
    
    const rejectionRate = stats.total > 0 
      ? Math.round((stats.rejected / stats.total) * 100) 
      : 0;

    const bottleneckStatus = workloadByStatus.reduce((max, curr) => 
      curr.count > max.count ? curr : max, workloadByStatus[0] || { status: 'ASSIGNED', count: 0 }
    );

    return {
      completionRate,
      rejectionRate,
      bottleneckStatus,
      delayedCount: stats.overdue,
      teamCount: data.teamPerformance.length,
      avgXpPerMember: data.teamPerformance.reduce((sum, t) => sum + t.average_xp_per_member, 0) / (data.teamPerformance.length || 1)
    };
  }, [data]);

  // Handle task approval — open reward modal
  const handleApprove = (taskId: string) => {
    const task = pendingApprovals.find(t => t.id === taskId);
    setSelectedTask(task ?? null);
    setRewardModalOpen(true);
  };

  const handleRewardApprove = async (taskId: string, reward: RewardData) => {
    const result = await headTaskApi.approveTask(taskId, reward);
    if (result.error) {
      toast.error(result.error);
      throw new Error(result.error);
    }
    toast.success(`⭐ ${reward.starType} star + ${reward.xpValue} XP granted!`);
    setSelectedTask(null);
    refetch();
  };

  // Handle task rejection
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
        <h3 className="text-lg font-semibold text-white mb-2">Failed to load strategic view</h3>
        <p className="text-[#90A1B9] max-w-md">{error}</p>
        <Button onClick={refetch} className="mt-4 bg-[#6366F1] hover:bg-[#5558E0]">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Completion Rate */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Completion Rate</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {metrics?.completionRate ?? 0}%
              </p>
            </div>
            <div className="bg-[#22C55E]/20 p-2 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-[#22C55E] mr-1" />
            <span className="text-[#22C55E]">{data.stats?.approved ?? 0} approved</span>
          </div>
        </Card>

        {/* Rejection Rate */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Rejection Rate</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {metrics?.rejectionRate ?? 0}%
              </p>
            </div>
            <div className="bg-[#EF4444]/20 p-2 rounded-lg">
              <XCircle className="h-5 w-5 text-[#EF4444]" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-sm">
            <TrendingDown className="h-4 w-4 text-[#EF4444] mr-1" />
            <span className="text-[#EF4444]">{data.stats?.rejected ?? 0} rejected</span>
          </div>
        </Card>

        {/* Delayed Tasks */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Delayed Tasks</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {metrics?.delayedCount ?? 0}
              </p>
            </div>
            <div className="bg-[#F59E0B]/20 p-2 rounded-lg">
              <Clock className="h-5 w-5 text-[#F59E0B]" />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#F59E0B]">
            Past deadline & incomplete
          </div>
        </Card>

        {/* Active Teams */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#62748E] text-sm">Active Teams</p>
              <p className="text-2xl font-bold text-white font-orbitron mt-1">
                {metrics?.teamCount ?? 0}
              </p>
            </div>
            <div className="bg-[#6366F1]/20 p-2 rounded-lg">
              <Users className="h-5 w-5 text-[#6366F1]" />
            </div>
          </div>
          <div className="mt-3 text-sm text-[#90A1B9]">
            Avg {Math.round(metrics?.avgXpPerMember ?? 0)} XP/member
          </div>
        </Card>
      </motion.div>

      {/* Main Content Tabs */}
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
                <span className="hidden sm:inline text-sm font-medium">Overview</span>
              </TabsTrigger>
              <TabsTrigger
                value="workload"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">Workload</span>
              </TabsTrigger>
              <TabsTrigger
                value="delayed"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <AlertTriangle className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">Bottlenecks</span>
                {delayedTasks.length > 0 && (
                  <span className="min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-red-500/20 text-red-300">
                    {delayedTasks.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="approvals"
                className={cn(
                  'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                  'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                  'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                  'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span className="hidden sm:inline text-sm font-medium">Approvals</span>
                {pendingApprovals.length > 0 && (
                  <span className="min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-black/20 text-white">
                    {pendingApprovals.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            {/* Workload Distribution */}
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 font-orbitron">Workload Distribution</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {workloadByStatus.map((item) => {
                  const display = TASK_STATUS_DISPLAY[item.status as TaskStatus];
                  return (
                    <div 
                      key={item.status} 
                      className="text-center p-4 rounded-xl bg-[#1E293B]/50 border border-[#314158]/30"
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

            {/* Team Performance */}
            {teamPerformance.length > 0 && (
              <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4 font-orbitron">Team Performance</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teamPerformance.map((team) => (
                    <div 
                      key={team.team_id}
                      className="p-4 rounded-xl bg-[#1E293B]/50 border border-[#314158]/30"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white font-medium">{team.team_name}</h4>
                        <ArrowUpRight className="h-4 w-4 text-[#22C55E]" />
                      </div>
                      <p className="text-sm text-[#62748E] mb-3">Lead: {team.lead_name}</p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-lg font-bold text-white">{team.members_count}</p>
                          <p className="text-xs text-[#62748E]">Members</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-[#6366F1]">{team.total_xp.toLocaleString()}</p>
                          <p className="text-xs text-[#62748E]">Total XP</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-[#22C55E]">{team.tasks_completed}</p>
                          <p className="text-xs text-[#62748E]">Tasks</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Workload Tab */}
          <TabsContent value="workload" className="mt-6">
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-6 font-orbitron">Status Breakdown</h3>
              <div className="space-y-4">
                {workloadByStatus.map((item) => {
                  const display = TASK_STATUS_DISPLAY[item.status as TaskStatus];
                  return (
                    <div key={item.status} className="flex items-center gap-4">
                      <div className="w-32 text-sm text-[#90A1B9]">{display?.label || item.status}</div>
                      <div className="flex-1 h-8 bg-[#1E293B] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: display?.color || '#6366F1' }}
                        />
                      </div>
                      <div className="w-20 text-right">
                        <span className="text-white font-medium">{item.count}</span>
                        <span className="text-[#62748E] text-sm ml-2">({item.percentage}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          {/* Delayed/Bottlenecks Tab */}
          <TabsContent value="delayed" className="mt-6">
            <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white font-orbitron">
                  Bottleneck: Delayed Tasks
                </h3>
                <Badge variant="outline" className="border-[#F59E0B] text-[#F59E0B]">
                  {delayedTasks.length} tasks
                </Badge>
              </div>
              
              {delayedTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-[#22C55E] mx-auto mb-4" />
                  <p className="text-white font-medium">No delayed tasks</p>
                  <p className="text-[#62748E] text-sm">Great job keeping on schedule!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {delayedTasks.map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                    />
                  ))}
                </div>
              )}
            </Card>

            {/* Rejected Tasks */}
            {rejectedTasks.length > 0 && (
              <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-6 mt-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white font-orbitron">
                    Bottleneck: Rejected Tasks
                  </h3>
                  <Badge variant="outline" className="border-[#EF4444] text-[#EF4444]">
                    {rejectedTasks.length} tasks
                  </Badge>
                </div>
                <div className="space-y-3">
                  {rejectedTasks.slice(0, 5).map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                    />
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Pending Approvals Tab */}
          <TabsContent value="approvals" className="mt-6">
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
                      onReject={() => {
                        setSelectedTask(task);
                        setRejectModalOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      <RewardTaskModal
        open={rewardModalOpen}
        onOpenChange={setRewardModalOpen}
        task={selectedTask}
        onApprove={handleRewardApprove}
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

export default HeadTasks;
