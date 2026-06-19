'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Key } from 'lucide-react';
import { ChangePasswordModal } from './ChangePasswordModal';

interface ChangePasswordCardProps {
  className?: string;
}

export function ChangePasswordCard({ className }: ChangePasswordCardProps) {
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  return (
    <>
      <Button 
        variant="outline" 
        className={className || "w-full justify-start gap-2 h-auto py-3 border-[#314158]/50 hover:bg-[#1E293B]/60"}
        onClick={() => setChangePasswordOpen(true)}
      >
        <div className="h-8 w-8 rounded-lg bg-[#EF4444]/10 flex items-center justify-center">
          <Key className="h-4 w-4 text-[#EF4444]" />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium text-white">Change Password</p>
          <p className="text-xs text-[#62748E]">Update your credentials</p>
        </div>
      </Button>

      <ChangePasswordModal 
        open={changePasswordOpen} 
        onOpenChange={setChangePasswordOpen} 
      />
    </>
  );
}
