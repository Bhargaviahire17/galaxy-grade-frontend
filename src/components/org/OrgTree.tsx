'use client';

import { useState, useCallback } from 'react';
import { useOrgTree, useOrgNode } from '@/hooks/use-org';
import { useAuth } from '@/hooks/use-auth';
import { OrgNode } from './OrgNode';
import { OrgNodeModal } from '../modals/OrgNodeModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Building2, Loader2, Network } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrgNode as OrgNodeType, OrgNodeType as NodeType } from '@/lib/api/org';
import { toast } from '@/hooks/use-toast';

export function OrgTree() {
  const { user } = useAuth();
  const { orgTree, isLoading, error, refresh } = useOrgTree();
  const { createNode, updateNode, deleteNode, isLoading: isMutating } = useOrgNode();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedNode, setSelectedNode] = useState<OrgNodeType | null>(null);
  const [parentIdForCreate, setParentIdForCreate] = useState<string | null>(null);

  // Check if user can manage org (admin or head)
  const canManage = !!(user && ['admin', 'head'].includes(user.role));

  const handleAddChild = useCallback((parentId: string, type: NodeType) => {
    setParentIdForCreate(parentId);
    setModalMode('create');
    setSelectedNode(null);
    setIsModalOpen(true);
  }, []);

  const handleEdit = useCallback((node: OrgNodeType) => {
    setSelectedNode(node);
    setModalMode('edit');
    setParentIdForCreate(null);
    setIsModalOpen(true);
  }, []);

  const handleDelete = useCallback(async (node: OrgNodeType) => {
    if (!confirm(`Are you sure you want to delete "${node.name}"? This action cannot be undone.`)) {
      return;
    }

    const result = await deleteNode(node.id);
    if (result.success) {
      toast({
        title: 'Deleted successfully',
        description: `"${node.name}" has been removed from the organization.`,
      });
      await refresh();
    } else {
      toast({
        title: 'Error',
        description: result.error || 'Failed to delete node.',
        variant: 'destructive',
      });
    }
  }, [deleteNode, refresh]);

  const handleModalSubmit = useCallback(async (data: { name: string; type: NodeType }) => {
    if (modalMode === 'create' && parentIdForCreate) {
      const result = await createNode({
        name: data.name,
        type: data.type,
        parentId: parentIdForCreate,
      });

      if (result.success) {
        toast({
          title: 'Created successfully',
          description: `"${data.name}" has been added to the organization.`,
        });
        setIsModalOpen(false);
        await refresh();
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to create node.',
          variant: 'destructive',
        });
      }
    } else if (modalMode === 'edit' && selectedNode) {
      const result = await updateNode(selectedNode.id, {
        name: data.name,
        type: data.type,
      });

      if (result.success) {
        toast({
          title: 'Updated successfully',
          description: `"${data.name}" has been updated.`,
        });
        setIsModalOpen(false);
        await refresh();
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to update node.',
          variant: 'destructive',
        });
      }
    }
  }, [modalMode, parentIdForCreate, selectedNode, createNode, updateNode, refresh]);

  if (isLoading) {
    return (
      <Card className="bg-[#0B1120]/60 border-[#314158]/30">
        <CardContent className="p-8">
          <div className="flex items-center justify-center gap-3 text-[#90A1B9]">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="font-space-grotesk">Loading organization...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-[#0B1120]/60 border-[#314158]/30">
        <CardContent className="p-8">
          <div className="text-center text-[#EF4444]">
            <p className="font-space-grotesk">{error}</p>
            <Button
              variant="outline"
              className="mt-4 border-[#314158] text-white"
              onClick={() => refresh()}
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!orgTree) {
    return (
      <Card className="bg-[#0B1120]/60 border-[#314158]/30">
        <CardContent className="p-8">
          <div className="text-center text-[#90A1B9]">
            <Network className="h-12 w-12 mx-auto mb-4 text-[#62748E]" />
            <p className="font-space-grotesk">No organization data available.</p>
            {canManage && (
              <Button
                className={cn(
                  'mt-4 bg-linear-to-r from-[#6366F1] to-[#8B5CF6]',
                  'hover:from-[#5558E0] hover:to-[#7C3AED] text-white'
                )}
                onClick={() => {
                  setModalMode('create');
                  setParentIdForCreate(null);
                  setIsModalOpen(true);
                }}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Create Company
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-[#0B1120]/60 border-[#314158]/30 overflow-hidden">
        <CardHeader className="border-b border-[#314158]/30">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
              <Network className="h-5 w-5 text-[#6366F1]" />
            </div>
            <div>
              <CardTitle className="text-white font-orbitron">Organizational Hierarchy</CardTitle>
              <CardDescription className="text-[#62748E] font-space-grotesk">
                Company → Division → Department → Team → Employee
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-2">
            <OrgNode
              node={orgTree}
              depth={0}
              onAddChild={canManage ? handleAddChild : undefined}
              onEdit={canManage ? handleEdit : undefined}
              onDelete={canManage ? handleDelete : undefined}
              canManage={canManage}
            />
          </div>
        </CardContent>
      </Card>

      <OrgNodeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        node={selectedNode}
        parentId={parentIdForCreate}
        onSubmit={handleModalSubmit}
        isLoading={isMutating}
      />
    </>
  );
}
