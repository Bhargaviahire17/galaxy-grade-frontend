'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, Building2, Layers, Folder, Users, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrgNode, OrgNodeType } from '@/lib/api/org';

interface OrgNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  node: OrgNode | null;
  parentId: string | null;
  onSubmit: (data: { name: string; type: OrgNodeType }) => void;
  isLoading: boolean;
}

const typeOptions: { value: OrgNodeType; label: string; icon: typeof Building2 }[] = [
  { value: 'company', label: 'Company', icon: Building2 },
  { value: 'division', label: 'Division', icon: Layers },
  { value: 'department', label: 'Department', icon: Folder },
  { value: 'team', label: 'Team', icon: Users },
];

export function OrgNodeModal({
  isOpen,
  onClose,
  mode,
  node,
  parentId,
  onSubmit,
  isLoading,
}: OrgNodeModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<OrgNodeType>('team');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && node) {
        setName(node.name);
        setType(node.type);
      } else {
        setName('');
        // Set default type based on parent
        if (parentId) {
          setType('team'); // Default for adding children
        } else {
          setType('company'); // Default for root
        }
      }
    }
  }, [isOpen, mode, node, parentId]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit({ name: name.trim(), type });
    }
  };

  if (!isOpen) return null;

  const isEdit = mode === 'edit';
  const title = isEdit ? 'Edit Node' : 'Add New Node';
  const submitLabel = isEdit ? 'Save Changes' : 'Create Node';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className={cn(
          'relative w-full max-w-md',
          'rounded-2xl bg-[#0B1120]/95 backdrop-blur-xl',
          'border border-[#6366F1]/30',
          'shadow-[0_0_40px_rgba(99,102,241,0.3)]'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#314158]/50">
          <h2 className="text-xl font-bold text-white font-orbitron">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#62748E] hover:text-white hover:bg-[#1E293B]/60 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Name Input */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white font-space-grotesk">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Engineering Division"
              className="bg-[#0B1120] border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1] focus:ring-[#6366F1]/20"
              required
            />
          </div>

          {/* Type Select */}
          <div className="space-y-2">
            <Label htmlFor="type" className="text-white font-space-grotesk">
              Type
            </Label>
            <Select value={type} onValueChange={(v) => setType(v as OrgNodeType)}>
              <SelectTrigger className="bg-[#0B1120] border-[#314158]/50 text-white focus:border-[#6366F1] focus:ring-[#6366F1]/20">
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-[#314158]/50">
                {typeOptions.map(({ value, label, icon: Icon }) => (
                  <SelectItem
                    key={value}
                    value={value}
                    className="text-white focus:bg-[#1E293B] focus:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-[#314158] text-white hover:bg-[#1E293B]"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !name.trim()}
              className={cn(
                'flex-1 bg-linear-to-r from-[#6366F1] to-[#8B5CF6]',
                'hover:from-[#5558E0] hover:to-[#7C3AED] text-white',
                'disabled:opacity-50'
              )}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                submitLabel
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
