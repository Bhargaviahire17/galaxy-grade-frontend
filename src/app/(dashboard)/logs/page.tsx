'use client';

import { useState, useCallback, useEffect } from 'react';
import { SuperAdminRoute } from '@/components/auth/super-admin-route';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import logsApi, { type SystemLog } from '@/services/logs.service';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Download,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { safeRelativeTime, safeFullDate, safeIsoDate } from '@/lib/date';
import { toast } from 'sonner';

const ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'LOGIN', 'LOGOUT', 'PASSWORD_RESET'];
const ENTITIES = ['Tenant', 'Admin'];
const LIMIT = 20;

function actionBadge(action: string) {
  const map: Record<string, string> = {
    CREATE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    UPDATE: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    DELETE: 'bg-red-500/15 text-red-400 border-red-500/30',
    STATUS_CHANGE: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    LOGIN: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    LOGOUT: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
    PASSWORD_RESET: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  };
  return map[action] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/30';
}


function SkeletonRow() {
  return (
    <tr className="border-b border-[#314158]/20">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 rounded bg-[#1E293B] animate-pulse" style={{ width: `${60 + i * 6}%` }} />
        </td>
      ))}
    </tr>
  );
}

function exportCsv(logs: SystemLog[]) {
  const headers = ['Action', 'Entity', 'Message', 'User', 'Role', 'Date'];
  const rows = logs.map((l) => [
    l.action,
    l.entity,
    `"${l.message.replace(/"/g, '""')}"`,
    l.userEmail ?? '',
    l.role ?? '',
    safeIsoDate(l.createdAt),
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `system-logs-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function SystemLogsContent() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [isClearing, setIsClearing] = useState(false);

  const totalPages = Math.ceil(total / LIMIT);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await logsApi.getLogs({
      page,
      limit: LIMIT,
      search: search || undefined,
      action: actionFilter || undefined,
      entity: entityFilter || undefined,
    });
    if (res.error || !res.data) {
      setError(res.error ?? 'Unknown error');
    } else {
      console.log('LOG DATA:', res.data.data);
      setLogs(res.data.data);
      setTotal(res.data.total);
    }
    setIsLoading(false);
  }, [page, search, actionFilter, entityFilter]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleFilterChange = (setter: (v: string) => void) => (value: string) => {
    setter(value === 'all' ? '' : value);
    setPage(1);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleClear = async () => {
    if (!confirm('Delete all system logs? This cannot be undone.')) return;
    setIsClearing(true);
    const res = await logsApi.clearLogs();
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(`Cleared ${res.data?.deleted ?? 0} logs`);
      fetchLogs();
    }
    setIsClearing(false);
  };

  return (
    <div className="space-y-6">
      <DashboardHeader pageTitle="System Logs" />

      <div className="space-y-6">
        {/* Filters + Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative w-full sm:w-72 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#90A1B9] group-focus-within:text-blue-400 transition-colors" />
              <Input
                placeholder="Search message or email..."
                className="pl-10 bg-[#0F172A]/40 border-[#314158]/50 focus:border-blue-500/50 transition-all"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            <Select value={actionFilter || 'all'} onValueChange={handleFilterChange(setActionFilter)}>
              <SelectTrigger className="w-full sm:w-44 bg-[#0F172A]/40 border-[#314158]/50">
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent className="bg-[#1E293B] border-[#314158]">
                <SelectItem value="all">All Actions</SelectItem>
                {ACTIONS.map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={entityFilter || 'all'} onValueChange={handleFilterChange(setEntityFilter)}>
              <SelectTrigger className="w-full sm:w-36 bg-[#0F172A]/40 border-[#314158]/50">
                <SelectValue placeholder="All Entities" />
              </SelectTrigger>
              <SelectContent className="bg-[#1E293B] border-[#314158]">
                <SelectItem value="all">All Entities</SelectItem>
                {ENTITIES.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportCsv(logs)}
              disabled={logs.length === 0}
              className="border-[#314158]/50 text-[#90A1B9] hover:text-white hover:bg-[#1E293B]"
            >
              <Download className="h-4 w-4 mr-1.5" /> Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              disabled={isClearing || logs.length === 0}
              className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              {isClearing ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1.5" />}
              Clear Logs
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-[#0B1120]/60 border border-[#314158]/40 backdrop-blur-sm rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#314158]/40 bg-[#0F172A]/60">
                  {['Action', 'Entity', 'Message', 'User', 'Role', 'Date'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#90A1B9] uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
                ) : error ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-3 text-red-400">
                        <AlertCircle className="h-8 w-8" />
                        <p>{error}</p>
                        <Button size="sm" variant="outline" onClick={fetchLogs} className="border-red-500/30 text-red-400">
                          Retry
                        </Button>
                      </div>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-3 text-[#90A1B9]">
                        <FileText className="h-10 w-10 opacity-30" />
                        <p className="text-base font-medium">No logs found</p>
                        <p className="text-xs opacity-60">SUPER_ADMIN activity will appear here</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-[#314158]/20 hover:bg-[#1E293B]/30 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Badge className={`text-xs border font-mono ${actionBadge(log.action)}`}>
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#90A1B9]">{log.entity}</td>
                      <td className="px-4 py-3 text-white max-w-xs">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="truncate block cursor-default">{log.message}</span>
                            </TooltipTrigger>
                            <TooltipContent className="bg-[#1E293B] border-[#314158] text-white max-w-sm">
                              {log.message}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </td>
                      <td className="px-4 py-3 text-[#90A1B9] text-xs">{log.userEmail ?? '—'}</td>
                      <td className="px-4 py-3">
                        {log.role ? (
                          <span className="text-xs text-[#7C86FF] font-mono">{log.role}</span>
                        ) : (
                          <span className="text-[#314158]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#90A1B9] text-xs whitespace-nowrap">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-default">
                                {safeRelativeTime(log.createdAt)}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="bg-[#1E293B] border-[#314158] text-white">
                              {safeFullDate(log.createdAt)}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#90A1B9]">
              Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total} logs
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || isLoading}
                className="border-white/10 text-white hover:bg-white/5 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-white px-4">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || isLoading}
                className="border-white/10 text-white hover:bg-white/5 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SystemLogsPage() {
  return (
    <SuperAdminRoute>
      <SystemLogsContent />
    </SuperAdminRoute>
  );
}
