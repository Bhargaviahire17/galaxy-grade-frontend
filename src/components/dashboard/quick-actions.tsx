'use client';

import { useState } from 'react';
import { Rocket, ClipboardList, Users, ListTodo, LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CreateTaskModal } from './create-task-modal';

interface QuickActionCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  accentColor: string;
  iconBg: string;
  onClick?: () => void;
  href?: string;
}

const cardCls = cn(
  'flex flex-col items-center justify-center gap-3 py-6 px-4 rounded-xl w-full h-full min-h-[120px]',
  'bg-[#0B1120]/80 border border-[#314158]/60 text-white',
  'hover:bg-gradient-to-br hover:from-[#6366F1]/15 hover:to-[#7C86FF]/5',
  'hover:border-[#6366F1]/50 hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]',
  'transition-all duration-300 cursor-pointer'
);

function CardContent({ icon: Icon, title, subtitle, accentColor, iconBg }: Omit<QuickActionCardProps, 'onClick' | 'href'>) {
  return (
    <>
      <div className={cn('p-2.5 rounded-lg border', iconBg)}>
        <Icon className={cn('h-5 w-5', accentColor)} />
      </div>
      <span className="text-[11px] font-semibold text-white tracking-widest uppercase leading-none text-center font-orbitron">
        {title}
      </span>
      <span className="text-[11px] font-normal text-[#62748E] leading-none text-center">{subtitle}</span>
    </>
  );
}

function QuickActionCard({ icon, title, subtitle, accentColor, iconBg, onClick, href }: QuickActionCardProps) {
  if (href) {
    return (
      <Link href={href} className={cardCls}>
        <CardContent icon={icon} title={title} subtitle={subtitle} accentColor={accentColor} iconBg={iconBg} />
      </Link>
    );
  }
  return (
    <button onClick={onClick} className={cardCls}>
      <CardContent icon={icon} title={title} subtitle={subtitle} accentColor={accentColor} iconBg={iconBg} />
    </button>
  );
}

export function QuickActions() {
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-5 hover:border-[#6366F1]/40 transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-orbitron">
            Quick Actions
          </h3>
          <Rocket className="h-4 w-4 text-[#7C86FF]" />
        </div>

        <div className="grid grid-cols-3 gap-3 flex-1">
          <QuickActionCard
            icon={ClipboardList}
            title="Create Task"
            subtitle="Assign Mission"
            accentColor="text-[#22C55E]"
            iconBg="bg-[#22C55E]/10 border-[#22C55E]/30"
            onClick={() => setCreateTaskOpen(true)}
          />
          <QuickActionCard
            icon={ListTodo}
            title="View Tasks"
            subtitle="Quest Log"
            accentColor="text-[#7C86FF]"
            iconBg="bg-[#6366F1]/10 border-[#6366F1]/30"
            href="/quest-log"
          />
          <QuickActionCard
            icon={Users}
            title="View Team"
            subtitle="Team Roster"
            accentColor="text-[#F59E0B]"
            iconBg="bg-[#F59E0B]/10 border-[#F59E0B]/30"
            href="/teams"
          />
        </div>
      </div>

      <CreateTaskModal open={createTaskOpen} onOpenChange={setCreateTaskOpen} />
    </>
  );
}
