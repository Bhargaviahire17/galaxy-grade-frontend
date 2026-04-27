'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Building2, Users, ChevronRight, Network } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import type { OrgNode } from '@/services/dashboard.service';

interface OrgTreePreviewProps {
  data: OrgNode | null;
  isLoading?: boolean;
  className?: string;
}

interface OrgNodeDisplayProps {
  node: OrgNode;
  depth?: number;
  isLast?: boolean;
  parentExpanded?: boolean;
}

const nodeTypeConfig = {
  company: {
    icon: Building2,
    color: 'text-[#6366F1]',
    bgColor: 'bg-[#6366F1]/10',
    borderColor: 'border-[#6366F1]/30',
  },
  division: {
    icon: Network,
    color: 'text-[#7C86FF]',
    bgColor: 'bg-[#7C86FF]/10',
    borderColor: 'border-[#7C86FF]/30',
  },
  department: {
    icon: Users,
    color: 'text-[#C27AFF]',
    bgColor: 'bg-[#C27AFF]/10',
    borderColor: 'border-[#C27AFF]/30',
  },
  team: {
    icon: Users,
    color: 'text-[#F59E0B]',
    bgColor: 'bg-[#F59E0B]/10',
    borderColor: 'border-[#F59E0B]/30',
  },
};

function OrgNodeDisplay({ node, depth = 0, isLast = true, parentExpanded = true }: OrgNodeDisplayProps) {
  const config = nodeTypeConfig[node.type as keyof typeof nodeTypeConfig] || nodeTypeConfig.department;
  const Icon = config.icon;
  const hasChildren = node.children && node.children.length > 0;
  const hasUsers = node.users && node.users.length > 0;

  return (
    <div className="relative">
      {/* Tree connector lines */}
      {depth > 0 && parentExpanded && (
        <>
          {/* Vertical line from parent */}
          <div 
            className="absolute -left-4 top-0 bottom-0 w-px bg-[#314158]/50"
            style={{ height: isLast ? '24px' : '100%' }}
          />
          {/* Horizontal line to this node */}
          <div className="absolute -left-4 top-6 w-4 h-px bg-[#314158]/50" />
        </>
      )}

      {/* Node content */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: depth * 0.05 }}
        className={cn(
          'flex items-center gap-3 p-3 rounded-xl border',
          'bg-white/5 backdrop-blur-sm',
          'transition-all duration-200',
          'hover:bg-white/10 hover:border-white/20',
          config.borderColor,
          depth > 0 && 'ml-6'
        )}
      >
        <div className={cn('p-2 rounded-lg', config.bgColor)}>
          <Icon className={cn('h-4 w-4', config.color)} />
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{node.name}</p>
          <div className="flex items-center gap-2 text-xs text-[#90A1B9]">
            <span className="capitalize">{node.type}</span>
            {hasUsers && (
              <>
                <span>•</span>
                <span>{node.users.length} member{node.users.length !== 1 ? 's' : ''}</span>
              </>
            )}
          </div>
        </div>

        {hasChildren && (
          <div className="flex items-center gap-1 text-xs text-[#62748E]">
            <span>{node.children.length}</span>
            <ChevronRight className="h-3 w-3" />
          </div>
        )}
      </motion.div>

      {/* Children */}
      {hasChildren && (
        <div className="mt-2 space-y-2">
          {node.children.map((child: OrgNode, index: number) => (
            <OrgNodeDisplay
              key={child.id}
              node={child}
              depth={depth + 1}
              isLast={index === node.children!.length - 1}
              parentExpanded={parentExpanded}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function OrgTreePreview({ data, isLoading, className }: OrgTreePreviewProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <CardHeader>
          <Skeleton className="h-6 w-48 bg-[#1E293B]" />
          <Skeleton className="h-4 w-32 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-16 w-full bg-[#1E293B]" />
            <Skeleton className="h-16 w-full bg-[#1E293B]" />
            <Skeleton className="h-16 w-full bg-[#1E293B]" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
            <Network className="h-5 w-5 text-[#C27AFF]" />
            Organization
          </CardTitle>
          <CardDescription className="text-[#90A1B9]">
            Company hierarchy and structure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex flex-col items-center justify-center text-[#90A1B9]">
            <Network className="h-12 w-12 mb-3 opacity-50" />
            <p className="text-sm">Organization data not available</p>
            <Link href="/org">
              <Button variant="outline" size="sm" className="mt-4 border-[#314158]/50 text-[#90A1B9] hover:text-white hover:border-[#6366F1]/50">
                View Organization
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate stats
  const calculateStats = (node: OrgNode): { totalNodes: number; totalUsers: number; maxDepth: number } => {
    let totalNodes = 1;
    let totalUsers = node.users?.length || 0;
    let maxDepth = 0;

    if (node.children) {
      for (const child of node.children) {
        const childStats = calculateStats(child);
        totalNodes += childStats.totalNodes;
        totalUsers += childStats.totalUsers;
        maxDepth = Math.max(maxDepth, childStats.maxDepth + 1);
      }
    }

    return { totalNodes, totalUsers, maxDepth };
  };

  const stats = calculateStats(data);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
    >
      <Card 
        className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-lg overflow-hidden"
        style={{ boxShadow: '0 4px 24px rgba(194,122,255,0.1)' }}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
                <Network className="h-5 w-5 text-[#C27AFF]" />
                Organization
              </CardTitle>
              <CardDescription className="text-[#90A1B9] mt-1">
                Company hierarchy and structure
              </CardDescription>
            </div>
            <Link href="/org">
              <Button 
                variant="outline" 
                size="sm" 
                className="border-[#314158]/50 text-[#90A1B9] hover:text-white hover:border-[#C27AFF]/50 hover:bg-[#C27AFF]/10"
              >
                View Full Tree
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>

          {/* Quick Stats */}
          <div className="flex gap-4 mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#6366F1]/10">
                <Building2 className="h-3 w-3 text-[#6366F1]" />
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Units</p>
                <p className="text-sm font-semibold text-white">{stats.totalNodes}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#7C86FF]/10">
                <Users className="h-3 w-3 text-[#7C86FF]" />
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Members</p>
                <p className="text-sm font-semibold text-white">{stats.totalUsers}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#C27AFF]/10">
                <Network className="h-3 w-3 text-[#C27AFF]" />
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Depth</p>
                <p className="text-sm font-semibold text-white">{stats.maxDepth + 1} levels</p>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
            <OrgNodeDisplay node={data} depth={0} isLast={true} />
          </div>
        </CardContent>
        
        {/* Subtle glow effect */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#C27AFF]/5 to-transparent pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export default OrgTreePreview;
