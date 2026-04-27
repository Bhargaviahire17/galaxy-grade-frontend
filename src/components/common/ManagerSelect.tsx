'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROLE_DISPLAY } from '@/services/user.service';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';

interface ManagerSelectProps {
  value: string;
  managers: Array<{ id: string; name: string; role: UserRole }>;
  hint: string;
  onChange: (id: string) => void;
}

export function ManagerSelect({ value, managers, hint, onChange }: ManagerSelectProps) {
  const hasManagers = managers.length > 0;

  return (
    <Select value={value} onValueChange={onChange} disabled={!hasManagers}>
      <SelectTrigger
        className={cn(
          'bg-[#1E293B] border-[#314158] hover:border-[#6366F1]/50 transition-colors h-10',
          !hasManagers && 'opacity-60 cursor-not-allowed',
        )}
      >
        <SelectValue placeholder={hasManagers ? 'Select manager' : `No eligible managers — ${hint.toLowerCase()}`} />
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={4}
        className="max-h-60 w-full min-w-(--radix-select-trigger-width) overflow-y-auto z-9999"
      >
        {hasManagers ? (
          managers.map((m) => {
            const display = ROLE_DISPLAY[m.role];
            return (
              <SelectItem key={m.id} value={m.id} className="py-2.5 px-3 cursor-pointer">
                <div className="flex items-center justify-between gap-3 w-full">
                  <span className="font-medium truncate">{m.name}</span>
                  {display && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                      style={{ color: display.color, background: `${display.color}20` }}
                    >
                      {display.label}
                    </span>
                  )}
                </div>
              </SelectItem>
            );
          })
        ) : (
          <div className="px-4 py-6 text-center">
            <AlertCircle className="h-5 w-5 mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">No eligible managers found</p>
            <p className="text-xs text-muted-foreground/70 mt-1">{hint}</p>
          </div>
        )}
      </SelectContent>
    </Select>
  );
}
