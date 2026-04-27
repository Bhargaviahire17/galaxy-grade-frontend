'use client';

import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import type { OrgNode, OrgNodeType } from '@/lib/api/org';

interface OrgNodeActionsProps {
  node: OrgNode;
  onAddChild?: (parentId: string, type: OrgNodeType) => void;
  onEdit?: (node: OrgNode) => void;
  onDelete?: (node: OrgNode) => void;
}

export function OrgNodeActions({
  node,
  onAddChild,
  onEdit,
  onDelete,
}: OrgNodeActionsProps) {
  const canAddChild = node.type !== 'team';

  return (
    <div className="flex items-center gap-1">
      {/* Add Child Button */}
      {canAddChild && onAddChild && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#22C55E] hover:text-[#22C55E] hover:bg-[#22C55E]/10"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-[#0B1120] border-[#314158]/50"
          >
            {node.type === 'company' && (
              <DropdownMenuItem
                onClick={() => onAddChild(node.id, 'division')}
                className="text-white hover:bg-[#1E293B] focus:bg-[#1E293B] cursor-pointer"
              >
                Add Division
              </DropdownMenuItem>
            )}
            {node.type === 'division' && (
              <DropdownMenuItem
                onClick={() => onAddChild(node.id, 'department')}
                className="text-white hover:bg-[#1E293B] focus:bg-[#1E293B] cursor-pointer"
              >
                Add Department
              </DropdownMenuItem>
            )}
            {(node.type === 'department' || node.type === 'division') && (
              <DropdownMenuItem
                onClick={() => onAddChild(node.id, 'team')}
                className="text-white hover:bg-[#1E293B] focus:bg-[#1E293B] cursor-pointer"
              >
                Add Team
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Edit Button */}
      {onEdit && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-[#6366F1] hover:text-[#6366F1] hover:bg-[#6366F1]/10"
          onClick={() => onEdit(node)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      )}

      {/* Delete Button */}
      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-[#EF4444] hover:text-[#EF4444] hover:bg-[#EF4444]/10"
          onClick={() => onDelete(node)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
