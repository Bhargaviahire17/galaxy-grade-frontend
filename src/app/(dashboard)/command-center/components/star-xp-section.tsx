'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useConfig } from '@/stores/config.store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Zap, Crown, Medal, Award, Save, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarXpSectionProps {
  readOnly?: boolean;
}

const STAR_TYPES = [
  {
    key: 'PLATINUM' as const,
    label: 'Platinum',
    icon: Crown,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/20',
    glowColor: 'shadow-purple-500/20',
    defaultXp: 250,
  },
  {
    key: 'GOLD' as const,
    label: 'Gold',
    icon: Medal,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    glowColor: 'shadow-amber-500/20',
    defaultXp: 100,
  },
  {
    key: 'SILVER' as const,
    label: 'Silver',
    icon: Award,
    color: 'text-slate-400',
    bgColor: 'bg-slate-500/10',
    borderColor: 'border-slate-500/20',
    glowColor: 'shadow-slate-500/20',
    defaultXp: 50,
  },
] as const;

export function StarXpSection({ readOnly = false }: StarXpSectionProps) {
  const { starXpConfigs, isLoadingXp, xpError, updateStarXpConfigs, isSaving, saveError } = useConfig();
  const [edited, setEdited] = useState<Record<string, number>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const getValue = (starType: string) => {
    if (edited[starType] !== undefined) return edited[starType];
    return (
      starXpConfigs.find((c) => c.starType === starType)?.xpValue ??
      STAR_TYPES.find((s) => s.key === starType)?.defaultXp ??
      0
    );
  };

  const handleChange = (starType: string, value: string) => {
    if (readOnly) return;
    const num = Math.max(1, parseInt(value) || 1);
    setEdited((prev) => ({ ...prev, [starType]: num }));
    setHasChanges(true);
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    const payload = {
      platinum: getValue('PLATINUM'),
      gold: getValue('GOLD'),
      silver: getValue('SILVER'),
    };
    const success = await updateStarXpConfigs(payload);
    if (success) {
      setEdited({});
      setHasChanges(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleReset = () => {
    setEdited({});
    setHasChanges(false);
    setSaveSuccess(false);
  };

  if (isLoadingXp) {
    return (
      <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl">
        <CardHeader>
          <Skeleton className="h-8 w-48 bg-[#1E293B]" />
          <Skeleton className="h-4 w-64 bg-[#1E293B]" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 bg-[#1E293B]" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl overflow-hidden">
      <CardHeader className="border-b border-[#314158]/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20">
              <Zap className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-white">Star XP Configuration</CardTitle>
              <CardDescription className="text-[#90A1B9]">
                Set how much XP each star type awards organization-wide
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <Badge className="bg-green-500/20 text-green-400 border border-green-500/20">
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STAR_TYPES.map((star, i) => {
            const Icon = star.icon;
            const current = getValue(star.key);
            const original =
              starXpConfigs.find((c) => c.starType === star.key)?.xpValue ?? star.defaultXp;
            const isChanged = current !== original;

            return (
              <motion.div
                key={star.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={cn(
                  'relative rounded-xl border p-5 transition-all duration-300',
                  star.bgColor,
                  star.borderColor,
                  isChanged && 'ring-1 ring-amber-500/50 border-amber-500/30'
                )}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn('p-2 rounded-lg bg-white/5', star.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className={cn('font-semibold', star.color)}>{star.label}</span>
                  {isChanged && (
                    <Badge
                      variant="outline"
                      className="ml-auto text-[10px] border-amber-500/30 text-amber-400"
                    >
                      Modified
                    </Badge>
                  )}
                </div>

                <div
                  className={cn(
                    'flex items-center bg-[#0B1120]/50 border border-[#314158]/50 rounded-lg px-3 py-2',
                    isChanged && 'border-amber-500/30',
                    readOnly && 'opacity-60'
                  )}
                >
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => handleChange(star.key, String(Math.max(1, current - 5)))}
                      className="text-white/60 hover:text-white px-2 text-lg leading-none transition-colors"
                    >
                      -
                    </button>
                  )}
                  <input
                    type="number"
                    min={1}
                    value={current}
                    disabled={readOnly}
                    readOnly={readOnly}
                    onChange={(e) => handleChange(star.key, e.target.value)}
                    className="w-full bg-transparent text-center outline-none text-white text-lg font-semibold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => handleChange(star.key, String(current + 5))}
                      className="text-white/60 hover:text-white px-2 text-lg leading-none transition-colors"
                    >
                      +
                    </button>
                  )}
                </div>
                <p className="text-xs text-[#90A1B9] mt-2">XP per star awarded</p>
              </motion.div>
            );
          })}
        </div>

        {(saveError || xpError) && (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {saveError || xpError}
          </div>
        )}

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
                  Save XP Values
                </>
              )}
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
