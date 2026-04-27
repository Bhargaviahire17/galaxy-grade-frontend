interface DashboardHeaderProps {
  pageTitle: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export function DashboardHeader({ pageTitle, description, badge, actions }: DashboardHeaderProps) {
  return (
    <div className="pb-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-white font-orbitron tracking-tight">{pageTitle}</h1>
            {badge}
          </div>
          {description && (
            <p className="text-[#90A1B9] mt-1 text-sm">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
