'use client';

import { useState } from 'react';
import { ChevronRight, ChevronDown, Building2, Layers, Folder, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrgNode as OrgNodeType, OrgNodeType as NodeType } from '@/lib/api/org';
import { OrgNodeActions } from './OrgNodeActions';

interface OrgNodeProps {
  node: OrgNodeType;
  depth?: number;
  onAddChild?: (parentId: string, type: NodeType) => void;
  onEdit?: (node: OrgNodeType) => void;
  onDelete?: (node: OrgNodeType) => void;
  canManage?: boolean;
}

const typeIcons: Record<NodeType, typeof Building2> = {
  company: Building2,
  division: Layers,
  department: Folder,
  team: Users,
};

const typeColors: Record<NodeType, string> = {
  company: 'text-[#C27AFF]',
  division: 'text-[#6366F1]',
  department: 'text-[#7C86FF]',
  team: 'text-[#90A1B9]',
};

const typeBgColors: Record<NodeType, string> = {
  company: 'bg-[#C27AFF]/10',
  division: 'bg-[#6366F1]/10',
  department: 'bg-[#7C86FF]/10',
  team: 'bg-[#90A1B9]/10',
};

export function OrgNode({
  node,
  depth = 0,
  onAddChild,
  onEdit,
  onDelete,
  canManage = false,
}: OrgNodeProps) {
  const [isExpanded, setIsExpanded] = useState(depth < 2);
  const [isHovered, setIsHovered] = useState(false);

  const hasChildren = node.children && node.children.length > 0;
  const childCount = node.children?.length || 0;
  const userCount = node.users?.length || 0;

  const Icon = typeIcons[node.type];

  return (
    <div className="w-full">
      {/* Node Card */}
      <div
        className={cn(
          'group relative flex items-center gap-3 p-4 rounded-xl transition-all duration-300',
          'bg-[#0B1120]/60 backdrop-blur-sm border border-[#314158]/30',
          'hover:bg-[#0B1120]/80 hover:border-[#6366F1]/30',
          'hover:shadow-[0_4px_20px_rgba(99,102,241,0.15)]'
        )}
        style={{ marginLeft: `${depth * 24}px` }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-md hover:bg-[#1E293B] transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-[#62748E]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[#62748E]" />
            )}
          </button>
        ) : (
          <div className="w-6" />
        )}

        {/* Icon */}
        <div
          className={cn(
            'h-10 w-10 rounded-xl flex items-center justify-center',
            typeBgColors[node.type]
          )}
        >
          <Icon className={cn('h-5 w-5', typeColors[node.type])} />
        </div>

        {/* Node Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold font-orbitron truncate">
            {node.name}
          </h3>
          <p className="text-sm text-[#62748E] font-space-grotesk">
            {childCount > 0
              ? `${childCount} item${childCount > 1 ? 's' : ''}`
              : userCount > 0
              ? `${userCount} member${userCount > 1 ? 's' : ''}`
              : 'No items'}
          </p>
        </div>

        {/* Actions - Only visible on hover for authorized users */}
        {canManage && (
          <div
            className={cn(
              'flex items-center gap-1 transition-opacity duration-200',
              isHovered ? 'opacity-100' : 'opacity-0'
            )}
          >
            <OrgNodeActions
              node={node}
              onAddChild={onAddChild}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="mt-2 space-y-2">
          {node.children.map((child) => (
            <OrgNode
              key={child.id}
              node={child}
              depth={depth + 1}
              onAddChild={onAddChild}
              onEdit={onEdit}
              onDelete={onDelete}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
