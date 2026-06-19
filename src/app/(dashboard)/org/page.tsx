'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import { useOrgStore, type OrgUser } from '@/stores/org.store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { 
  Network, 
  RefreshCw, 
  Users,
  ChevronRight,
  ChevronDown,
  Shield,
  Eye,
  AlertCircle,
  Mail,
  UserCog,
  Crown,
  User,
  Building
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Get all subordinate IDs of a selected node (recursively)
function getSubordinateIds(node: OrgUser): Set<string> {
  const ids = new Set<string>();
  
  const collectIds = (n: OrgUser) => {
    if (n.children?.length) {
      n.children.forEach(child => {
        ids.add(child.id);
        collectIds(child);
      });
    }
  };
  
  collectIds(node);
  return ids;
}

// ============================================================================
// ORG NODE COMPONENT
// ============================================================================

interface OrgTreeNodeProps {
  node: OrgUser;
  depth?: number;
  onSelect?: (node: OrgUser) => void;
  isSelected?: boolean;
  highlightedNodeIds?: Set<string>;
}

// Role-based colors and icons
const roleConfig = {
  SUPER_ADMIN: { 
    color: 'text-[#C27AFF]', 
    bg: 'bg-[#C27AFF]/10', 
    border: 'border-[#C27AFF]/30',
    icon: Crown,
    label: 'Super Admin'
  },
  ADMIN: { 
    color: 'text-[#6366F1]', 
    bg: 'bg-[#6366F1]/10', 
    border: 'border-[#6366F1]/30',
    icon: Building,
    label: 'Admin'
  },
  HEAD: { 
    color: 'text-[#22C55E]', 
    bg: 'bg-[#22C55E]/10', 
    border: 'border-[#22C55E]/30',
    icon: UserCog,
    label: 'Head'
  },
  LEAD: { 
    color: 'text-[#F59E0B]', 
    bg: 'bg-[#F59E0B]/10', 
    border: 'border-[#F59E0B]/30',
    icon: Users,
    label: 'Lead'
  },
  EMPLOYEE: { 
    color: 'text-[#90A1B9]', 
    bg: 'bg-[#90A1B9]/10', 
    border: 'border-[#90A1B9]/30',
    icon: User,
    label: 'Employee'
  },
};

function OrgTreeNode({ 
  node, 
  depth = 0, 
  onSelect,
  isSelected = false,
  highlightedNodeIds = new Set(),
}: OrgTreeNodeProps) {
  const { expandedNodes, toggleNode } = useOrgStore();
  const isExpanded = expandedNodes.has(node.id);
  const hasChildren = node.children && node.children.length > 0;
  const childCount = node.children?.length || 0;
  
  const config = roleConfig[node.role] || roleConfig.EMPLOYEE;
  const Icon = config.icon;

  return (
    <div className="w-full">
      {/* Node Card */}
      <div
        className={cn(
          'group relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300',
          'bg-[#0B1120]/60 backdrop-blur-sm border',
          isSelected || highlightedNodeIds.has(node.id)
            ? 'border-[#6366F1] bg-[#6366F1]/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
            : 'border-[#314158]/30 hover:border-[#6366F1]/30 hover:bg-[#0B1120]/80',
          'hover:shadow-[0_4px_20px_rgba(99,102,241,0.1)]'
        )}
        style={{ marginLeft: `${depth * 24}px` }}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <button
            onClick={() => toggleNode(node.id)}
            className="p-1.5 rounded-lg hover:bg-[#1E293B] transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-[#62748E]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[#62748E]" />
            )}
          </button>
        ) : (
          <div className="w-8" />
        )}

        {/* Avatar */}
        <Avatar className={cn('h-10 w-10 border-2', config.border, config.bg)}>
          <AvatarFallback className={cn('text-sm font-semibold', config.color)}>
            {node.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {/* Node Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold font-orbitron truncate">
            {node.name}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge 
              variant="outline" 
              className={cn('text-xs border-0 px-2 py-0', config.bg, config.color)}
            >
              {config.label}
            </Badge>
            {childCount > 0 && (
              <span className="text-xs text-[#62748E]">
                {childCount} subordinate{childCount === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onSelect && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelect(node)}
              className="h-8 text-[#90A1B9] hover:text-white hover:bg-[#1E293B]"
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="mt-2 space-y-2">
          {node.children!.map((child) => (
            <OrgTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              onSelect={onSelect}
              isSelected={isSelected}
              highlightedNodeIds={highlightedNodeIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// LOADING SKELETON
// ============================================================================

function OrgSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl bg-[#1E293B]" />
          <div className="flex-1">
            <Skeleton className="h-4 w-48 bg-[#1E293B] mb-2" />
            <Skeleton className="h-3 w-24 bg-[#1E293B]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// EMPTY STATE
// ============================================================================

interface EmptyOrgStateProps {
  onCreate?: () => void;
  canManage?: boolean;
}

function EmptyOrgState({ onCreate, canManage }: EmptyOrgStateProps) {
  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/30">
      <CardContent className="p-12 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center">
          <Network className="h-10 w-10 text-[#6366F1]" />
        </div>
        {canManage ? (
          // SUPER_ADMIN view - can create
          <>
            <h3 className="text-xl font-semibold text-white font-orbitron mb-2">
              No Organization Structure
            </h3>
            <p className="text-[#90A1B9] max-w-md mx-auto mb-6">
              Your organization hierarchy hasn&apos;t been set up yet. 
              Create your first organizational unit to get started.
            </p>
            {onCreate && (
              <Button
                onClick={onCreate}
                className={cn(
                  'bg-linear-to-r from-[#6366F1] to-[#8B5CF6]',
                  'hover:from-[#5558E0] hover:to-[#7C3AED] text-white'
                )}
              >
                <Building className="h-4 w-4 mr-2" />
                Create Company
              </Button>
            )}
          </>
        ) : (
          // ADMIN/HEAD/LEAD view - read only
          <>
            <h3 className="text-xl font-semibold text-white font-orbitron mb-2">
              Organization Overview
            </h3>
            <p className="text-[#90A1B9] max-w-md mx-auto mb-2">
              Your organization structure is managed by SuperAdmin.
            </p>
            <p className="text-[#62748E] max-w-md mx-auto text-sm">
              Organization structure has not been configured yet.
              <br />
              Please contact SuperAdmin.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// ERROR STATE
// ============================================================================

function ErrorOrgState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <Card className="bg-[#0B1120]/60 border-red-500/30">
      <CardContent className="p-12 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-500/10 flex items-center justify-center">
          <AlertCircle className="h-10 w-10 text-red-500" />
        </div>
        <h3 className="text-xl font-semibold text-white font-orbitron mb-2">
          Failed to Load Organization
        </h3>
        <p className="text-red-400 max-w-md mx-auto mb-6">
          {error}
        </p>
        <Button
          onClick={onRetry}
          variant="outline"
          className="border-[#314158] text-white hover:bg-[#1E293B]"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// NODE DETAILS PANEL
// ============================================================================

function NodeDetailsPanel({ node, onClose }: { node: OrgUser; onClose: () => void }) {
  const config = roleConfig[node.role] || roleConfig.EMPLOYEE;
  const Icon = config.icon;
  
  return (
    <Card className="bg-[#0B1120]/80 border-[#6366F1]/30 h-full">
      <CardHeader className="border-b border-[#314158]/30">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', config.bg)}>
              <Icon className={cn('h-6 w-6', config.color)} />
            </div>
            <div>
              <CardTitle className="text-white font-orbitron">{node.name}</CardTitle>
              <CardDescription className="text-[#62748E] mt-1 flex items-center gap-2">
                <Badge className={cn('text-xs border-0', config.bg, config.color)}>
                  {config.label}
                </Badge>
                {node.isActive ? (
                  <span className="text-green-500 text-xs">● Active</span>
                ) : (
                  <span className="text-red-500 text-xs">● Inactive</span>
                )}
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-[#62748E] hover:text-white"
          >
            Close
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Contact Info */}
        <div className="flex items-center gap-2 text-[#90A1B9] text-sm">
          <Mail className="h-4 w-4" />
          {node.email}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className={cn('rounded-lg p-3', config.bg)}>
            <div className={cn('text-xs mb-1', config.color)}>Subordinates</div>
            <div className="text-2xl font-semibold text-white">
              {node.children?.length || 0}
            </div>
          </div>
          <div className="bg-[#1E293B]/50 rounded-lg p-3">
            <div className="text-xs text-[#62748E] mb-1">Role Level</div>
            <div className="text-2xl font-semibold text-white">
              {node.role === 'SUPER_ADMIN' ? '5' : 
               node.role === 'ADMIN' ? '4' :
               node.role === 'HEAD' ? '3' :
               node.role === 'LEAD' ? '2' : '1'}
            </div>
          </div>
        </div>

        {/* Subordinates */}
        {node.children && node.children.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
              <Network className="h-4 w-4 text-[#6366F1]" />
              Direct Reports ({node.children.length})
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {node.children.map((child) => {
                const childConfig = roleConfig[child.role] || roleConfig.EMPLOYEE;
                return (
                  <div 
                    key={child.id} 
                    className="p-3 rounded-lg bg-[#1E293B]/30 flex items-center gap-3"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={cn('text-xs', childConfig.color, childConfig.bg)}>
                        {child.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{child.name}</p>
                      <p className={cn('text-xs', childConfig.color)}>{childConfig.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// MAIN ORGANIZATION PAGE
// ============================================================================

export default function OrganizationPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated, hasHydrated } = useAuth();
  const { 
    orgTree, 
    isLoading: orgLoading, 
    error, 
    selectedNode,
    fetchOrgTree, 
    refreshOrgTree,
    selectNode,
    canViewFullOrg,
    expandAll,
    collapseAll,
  } = useOrgStore();

  // Auth guard
  useEffect(() => {
    if (hasHydrated && !authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [hasHydrated, authLoading, isAuthenticated, router]);

  // Fetch org tree on mount
  useEffect(() => {
    if (isAuthenticated && user && canViewFullOrg(user.role)) {
      fetchOrgTree();
    }
  }, [isAuthenticated, user, fetchOrgTree, canViewFullOrg]);

  const handleSelectNode = useCallback((node: OrgUser) => {
    selectNode(node.id);
  }, [selectNode]);

  // Calculate highlighted node IDs (selected node + subordinates)
  const highlightedNodeIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();
    const ids = getSubordinateIds(selectedNode);
    ids.add(selectedNode.id); // Include the selected node itself
    return ids;
  }, [selectedNode]);

  if (!hasHydrated || authLoading) {
    return (
      <>
        <DashboardHeader pageTitle="Organization" />
        <div className="space-y-6">
          <OrgSkeleton />
        </div>
      </>
    );
  }

  // No user
  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        pageTitle="Organization"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refreshOrgTree()}
              disabled={orgLoading}
              className="text-[#90A1B9] hover:text-white"
            >
              <RefreshCw className={cn('h-4 w-4 mr-2', orgLoading && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Main Content */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tree View */}
          <div className="lg:col-span-2 space-y-4">
            {orgLoading ? (
              <Card className="bg-[#0B1120]/60 border-[#314158]/30">
                <CardContent className="p-6">
                  <OrgSkeleton />
                </CardContent>
              </Card>
            ) : error ? (
              <ErrorOrgState error={error} onRetry={refreshOrgTree} />
            ) : !orgTree || orgTree.length === 0 ? (
              <EmptyOrgState canManage={false} />
            ) : (
              <Card className="bg-[#0B1120]/60 border-[#314158]/30 overflow-hidden">
                <CardHeader className="border-b border-[#314158]/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
                        <Network className="h-5 w-5 text-[#6366F1]" />
                      </div>
                      <div>
                        <CardTitle className="text-white font-orbitron">Organizational Hierarchy</CardTitle>
                        <CardDescription className="text-[#62748E] font-space-grotesk">
                    
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={expandAll}
                        className="text-xs text-[#90A1B9] hover:text-white"
                      >
                        Expand All
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={collapseAll}
                        className="text-xs text-[#90A1B9] hover:text-white"
                      >
                        Collapse All
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    {orgTree.map((rootNode) => (
                      <OrgTreeNode
                        key={rootNode.id}
                        node={rootNode}
                        onSelect={handleSelectNode}
                        isSelected={selectedNode?.id === rootNode.id}
                        highlightedNodeIds={highlightedNodeIds}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Details Panel */}
          <div className="lg:col-span-1">
            {selectedNode ? (
              <NodeDetailsPanel 
                node={selectedNode} 
                onClose={() => selectNode(null)} 
              />
            ) : (
              <Card className="bg-[#0B1120]/60 border-[#314158]/30 h-full">
                <CardContent className="p-12 text-center flex flex-col items-center justify-center h-full">
                  <div className="w-16 h-16 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center mb-4">
                    <Shield className="h-8 w-8 text-[#6366F1]" />
                  </div>
                  <h3 className="text-lg font-semibold text-white font-orbitron mb-2">
                    Select a Person
                  </h3>
                  <p className="text-[#90A1B9] text-sm">
                    Click on any person to view details and their team.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
