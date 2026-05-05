'use client';

import type { UserWithManager } from '@/services/user.service';
import { ROLE_DISPLAY } from '@/stores/users.store';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Edit, Key, Users, UserCheck, UserCog, Sparkles, Power, PowerOff, Lock } from 'lucide-react';
import { useUsers } from '@/stores/users.store';
import { useAuth } from '@/stores/auth.store';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { DeactivateConfirmModal } from './deactivate-confirm-modal';

interface UsersTableProps {
  users: UserWithManager[];
  isLoading?: boolean;
  onAssignManager?: (user: UserWithManager) => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getRoleBadgeColor(role: string): string {
  const colors: Record<string, string> = {
    'ADMIN': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    'HEAD': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    'LEAD': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    'EMPLOYEE': 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  };
  return colors[role] || colors['EMPLOYEE'];
}

export function UsersTable({ users, isLoading, onAssignManager }: UsersTableProps) {
  const { openEditModal, selectUser, resetUserPassword, toggleUserStatus, getSubordinates, refreshUsers } = useUsers();
  const { user: currentUser } = useAuth();
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [userToToggle, setUserToToggle] = useState<UserWithManager | null>(null);
  const [subordinateCount, setSubordinateCount] = useState(0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#6366F1]/30 border-t-[#6366F1]" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="bg-[#0B1120]/60 border border-[#314158]/40 backdrop-blur-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#314158]/40 bg-[#0F172A]/60 hover:bg-transparent">
              <TableHead className="px-4 py-3 text-xs font-semibold text-[#90A1B9] uppercase tracking-wider">User</TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold text-[#90A1B9] uppercase tracking-wider">Role</TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold text-[#90A1B9] uppercase tracking-wider">Manager / Team</TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold text-[#90A1B9] uppercase tracking-wider">Status</TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold text-[#90A1B9] uppercase tracking-wider text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => {
              const isSelf = currentUser?.id === user.id;
              const hasManager = !!user.manager;
              const displayName = user.name || 'Unknown';
              
              return (
                <TableRow 
                  key={user.id} 
                  className={cn(
                    "border-b border-[#314158]/20 hover:bg-[#1E293B]/30 transition-colors",
                    isSelf && "bg-[#6366F1]/5",
                    !user.isActive && "opacity-60"
                  )}
                >
                  {/* User Column */}
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-[#314158]/50">
                        <AvatarFallback className="bg-[#1E293B] text-[#90A1B9] text-xs font-medium">
                          {getInitials(displayName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-white truncate">{displayName}</p>
                          {isSelf && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-[#6366F1]/30 text-[#6366F1]">
                              You
                            </Badge>
                          )}
                          {user.isFirstLogin && (
                            <Tooltip>
                              <TooltipTrigger>
                                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs">First login - password change pending</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                          {user.forcePasswordChange && (
                            <Tooltip>
                              <TooltipTrigger>
                                <Lock className="h-3.5 w-3.5 text-red-400" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs">Password reset required - temporary password active</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                        <p className="text-sm text-[#90A1B9] truncate">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Role Column */}
                  <TableCell className="px-4 py-3">
                    <Badge 
                      variant="outline" 
                      className={cn("text-xs font-medium", getRoleBadgeColor(user.role))}
                    >
                      {ROLE_DISPLAY[user.role]?.label || user.role}
                    </Badge>
                  </TableCell>

                  {/* Manager Column */}
                  <TableCell className="px-4 py-3">
                    {hasManager ? (
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-3.5 w-3.5 text-[#62748E]" />
                        <div className="min-w-0">
                          <p className="text-sm text-white truncate">{user.manager!.name}</p>
                          <p className="text-xs text-[#62748E]">
                            {ROLE_DISPLAY[user.manager!.role]?.label || user.manager!.role}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-[#62748E]">
                        <Users className="h-3.5 w-3.5" />
                        <span className="text-sm">No manager assigned</span>
                      </div>
                    )}
                  </TableCell>

                  {/* Status Column */}
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "h-2 w-2 rounded-full",
                        user.isActive ? "bg-emerald-400" : "bg-red-400"
                      )} />
                      <span className={cn(
                        "text-sm",
                        user.isActive ? "text-emerald-400" : "text-red-400"
                      )}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </TableCell>

                  {/* Actions Column */}
                  <TableCell className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditModal(user)}
                            className="h-8 w-8 p-0 text-[#90A1B9] hover:text-white hover:bg-[#1E293B]"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">Edit user</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={resettingId === user.id}
                            onClick={async () => {
                              setResettingId(user.id);
                              selectUser(user);
                              await resetUserPassword(user.id);
                              setResettingId(null);
                            }}
                            className="h-8 w-8 p-0 text-[#90A1B9] hover:text-amber-400 hover:bg-amber-500/10"
                          >
                            {resettingId === user.id ? (
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#90A1B9]/30 border-t-[#90A1B9]" />
                            ) : (
                              <Key className="h-4 w-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">Reset password</p>
                        </TooltipContent>
                      </Tooltip>

                      {/* Assign Manager - Only for non-ADMIN users */}
                      {user.role !== 'ADMIN' && onAssignManager && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={assigningId === user.id}
                              onClick={() => {
                                setAssigningId(user.id);
                                onAssignManager(user);
                                setAssigningId(null);
                              }}
                              className="h-8 w-8 p-0 text-[#90A1B9] hover:text-[#6366F1] hover:bg-[#6366F1]/10"
                            >
                              <UserCog className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">
                              {user.manager ? 'Change manager' : 'Assign manager'}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      )}

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              if (isSelf) return;
                              
                              // If deactivating and user might have subordinates, check first
                              if (user.isActive) {
                                const subordinates = getSubordinates(user.id);
                                if (subordinates.length > 0) {
                                  setSubordinateCount(subordinates.length);
                                  setUserToToggle(user);
                                  setConfirmModalOpen(true);
                                  return;
                                }
                              }
                              
                              // Otherwise toggle directly
                              setTogglingId(user.id);
                              await toggleUserStatus(user.id, !user.isActive);
                              setTogglingId(null);
                            }}
                            disabled={isSelf || togglingId === user.id}
                            className={cn(
                              "h-8 w-8 p-0",
                              isSelf 
                                ? "text-[#62748E] cursor-not-allowed" 
                                : user.isActive
                                  ? "text-[#90A1B9] hover:text-red-400 hover:bg-red-500/10"
                                  : "text-[#90A1B9] hover:text-emerald-400 hover:bg-emerald-500/10"
                            )}
                          >
                            {togglingId === user.id ? (
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#90A1B9]/30 border-t-[#90A1B9]" />
                            ) : user.isActive ? (
                              <PowerOff className="h-4 w-4" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">
                            {isSelf 
                              ? 'Cannot deactivate yourself' 
                              : user.isActive 
                                ? 'Deactivate user' 
                                : 'Activate user'
                            }
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        </div>
      </div>

      {/* Confirmation Modal for Deactivation */}
      <DeactivateConfirmModal
        user={userToToggle}
        subordinateCount={subordinateCount}
        isOpen={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
          setUserToToggle(null);
          setSubordinateCount(0);
        }}
        onConfirm={async () => {
          if (!userToToggle) return;
          
          setTogglingId(userToToggle.id);
          const result = await toggleUserStatus(userToToggle.id, !userToToggle.isActive);
          setTogglingId(null);
          
          if (result.success) {
            setConfirmModalOpen(false);
            setUserToToggle(null);
            setSubordinateCount(0);
            await refreshUsers();
          }
        }}
        isLoading={togglingId === userToToggle?.id}
      />
    </TooltipProvider>
  );
}
