'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useConfig } from '@/stores/config.store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { 
  Crown, 
  Medal, 
  Award, 
  Settings2, 
  Save, 
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarLimitsSectionProps {
  limits: {
    LEAD: { SILVER: number; GOLD: number; PLATINUM: number };
    HEAD: { SILVER: number; GOLD: number; PLATINUM: number };
  } | null;
  isLoading: boolean;
  readOnly?: boolean;
}

// Only HEAD and LEAD roles have configurable star limits
// ADMIN and EMPLOYEE are excluded from limit configuration
const ROLES = [
  { key: 'HEAD', label: 'Head', description: 'Commander - Department heads' },
  { key: 'LEAD', label: 'Lead', description: 'Mission Control - Team managers' },
] as const;

const STAR_TYPES = [
  { key: 'PLATINUM', label: 'Platinum', icon: Crown, color: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/20' },
  { key: 'GOLD', label: 'Gold', icon: Medal, color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/20' },
  { key: 'SILVER', label: 'Silver', icon: Award, color: 'text-slate-400', bgColor: 'bg-slate-500/10', borderColor: 'border-slate-500/20' },
] as const;

export function StarLimitsSection({ limits, isLoading, readOnly = false }: StarLimitsSectionProps) {
  const { updateStarLimits, initializeDefaults, isSaving, saveError } = useConfig();
  const [editedLimits, setEditedLimits] = useState<Record<string, Record<string, number>>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const getCurrentValue = (role: string, starType: string) => {
    if (editedLimits[role]?.[starType] !== undefined) {
      return editedLimits[role][starType];
    }
    return limits?.[role as keyof typeof limits]?.[starType as 'SILVER' | 'GOLD' | 'PLATINUM'] || 0;
  };

  const handleChange = (role: string, starType: string, value: string) => {
    if (readOnly) return;
    const numValue = parseInt(value) || 0;
    setEditedLimits((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [starType]: numValue,
      },
    }));
    setHasChanges(true);
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    const head = {
      platinum: getCurrentValue('HEAD', 'PLATINUM'),
      gold: getCurrentValue('HEAD', 'GOLD'),
      silver: getCurrentValue('HEAD', 'SILVER'),
    };
    const lead = {
      platinum: getCurrentValue('LEAD', 'PLATINUM'),
      gold: getCurrentValue('LEAD', 'GOLD'),
      silver: getCurrentValue('LEAD', 'SILVER'),
    };
    const success = await updateStarLimits({ head, lead });
    if (success) {
      setHasChanges(false);
      setEditedLimits({});
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleReset = () => {
    setEditedLimits({});
    setHasChanges(false);
    setSaveSuccess(false);
  };

  const handleInitialize = async () => {
    if (readOnly) return;
    const success = await initializeDefaults();
    if (success) {
      setEditedLimits({});
      setHasChanges(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  if (isLoading) {
    return (
      <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl">
        <CardHeader>
          <Skeleton className="h-8 w-48 bg-[#1E293B]" />
          <Skeleton className="h-4 w-64 bg-[#1E293B]" />
        </CardHeader>
        <CardContent className="space-y-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 bg-[#1E293B]" />
          ))}
        </CardContent>
      </Card>
    );
  }

  // Show initialize button if no limits configured
  // Check if any role has any star type limits (limits come as { LEAD: {}, HEAD: {}, ADMIN: {} } when empty)
  const hasNoLimits = !limits || !Object.values(limits).some(
    (roleLimits) => Object.keys(roleLimits).length > 0
  );

  return (
    <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl overflow-hidden">
      <CardHeader className="border-b border-[#314158]/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-linear-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20">
              <Settings2 className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-white">
                Star Limits Configuration
              </CardTitle>
              <CardDescription className="text-[#90A1B9]">
                Configure quarterly star award limits per role
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <Badge variant="default" className="bg-green-500/20 text-green-400 border-green-500/20">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Saved
              </Badge>
            )}
            {hasChanges && (
              <Badge variant="outline" className="border-amber-500/30 text-amber-400">
                <AlertCircle className="h-3 w-3 mr-1" />
                Unsaved Changes
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {hasNoLimits ? (
          <div className="text-center py-8">
            <p className="text-[#90A1B9] mb-4">No star limits configured yet.</p>
            {!readOnly && (
              <button
                type="button"
                onClick={handleInitialize}
                disabled={isSaving}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <RotateCcw className="h-4 w-4" />
                Initialize Default Limits
              </button>
            )}
          </div>
        ) : (
          <>
            {ROLES.map((role, roleIndex) => (
              <motion.div
                key={role.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: roleIndex * 0.1 }}
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    {role.label}
                    <span className="text-xs font-normal text-[#90A1B9]">
                      ({role.description})
                    </span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {STAR_TYPES.map((starType) => {
                    const Icon = starType.icon;
                    const currentValue = getCurrentValue(role.key, starType.key);
                    const originalValue = limits?.[role.key as keyof typeof limits]?.[starType.key as 'SILVER' | 'GOLD' | 'PLATINUM'] || 0;
                    const isChanged = currentValue !== originalValue;

                    return (
                      <div
                        key={starType.key}
                        className={cn(
                          'relative rounded-xl border p-4 transition-all duration-300',
                          starType.bgColor,
                          starType.borderColor,
                          isChanged && 'ring-1 ring-amber-500/50 border-amber-500/30'
                        )}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className={cn('p-2 rounded-lg bg-white/5', starType.color)}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <Label className={cn('font-medium', starType.color)}>
                            {starType.label}
                          </Label>
                          {isChanged && (
                            <Badge variant="outline" className="ml-auto text-[10px] border-amber-500/30 text-amber-400">
                              Modified
                            </Badge>
                          )}
                        </div>
                        <div className={cn(
                          'flex items-center bg-[#0B1120]/50 border border-[#314158]/50 rounded-lg px-3 py-2 w-full',
                          isChanged && 'border-amber-500/30',
                          readOnly && 'opacity-60'
                        )}>
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() => handleChange(role.key, starType.key, String(Math.max(0, currentValue - 1)))}
                              className="text-white/60 hover:text-white px-2 text-lg leading-none"
                            >
                              -
                            </button>
                          )}
                          <input
                            type="number"
                            min={0}
                            value={currentValue}
                            disabled={readOnly}
                            readOnly={readOnly}
                            onChange={(e) => handleChange(role.key, starType.key, e.target.value)}
                            className="w-full bg-transparent text-center outline-none text-white text-lg font-semibold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none cursor-default"
                          />
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() => handleChange(role.key, starType.key, String(currentValue + 1))}
                              className="text-white/60 hover:text-white px-2 text-lg leading-none"
                            >
                              +
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-[#90A1B9] mt-2">
                          stars per quarter
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}

            {/* Error Display */}
            {saveError && (
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {saveError}
              </div>
            )}

            {/* Action Buttons - Hidden in read-only mode */}
            {!readOnly && (
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#314158]/20">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasChanges || isSaving}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium border border-[#314158]/50 text-[#90A1B9] hover:text-white hover:bg-[#1E293B] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!hasChanges || isSaving}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  {isSaving ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
