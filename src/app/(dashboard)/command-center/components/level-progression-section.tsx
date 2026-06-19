'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useConfig } from '@/stores/config.store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  TrendingUp,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface LevelProgressionSectionProps {
  readOnly?: boolean;
}

interface EditableLevel {
  id?: string;
  level: number;
  name: string;
  xpRequired: number;
  isNew?: boolean;
}

function getLevelGrade(level: number): string {
  if (level >= 10) return 'Master';
  if (level >= 8) return 'Expert';
  if (level >= 6) return 'Advanced';
  if (level >= 4) return 'Intermediate';
  if (level >= 2) return 'Novice';
  return 'Beginner';
}

function getLevelGradeColor(level: number): string {
  if (level >= 10) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
  if (level >= 8) return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
  if (level >= 6) return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
  if (level >= 4) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  if (level >= 2) return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  return 'text-[#90A1B9] bg-white/5 border-white/10';
}

function getLevelBadgeGlow(level: number): string {
  if (level >= 10) return 'border-yellow-500/40 shadow-yellow-500/20';
  if (level >= 8) return 'border-purple-500/40 shadow-purple-500/20';
  if (level >= 6) return 'border-blue-500/40 shadow-blue-500/20';
  if (level >= 4) return 'border-emerald-500/40 shadow-emerald-500/20';
  if (level >= 2) return 'border-slate-500/40 shadow-slate-500/20';
  return 'border-[#314158]/60 shadow-transparent';
}

export function LevelProgressionSection({ readOnly = false }: LevelProgressionSectionProps) {
  const {
    levelConfigs,
    isLoadingLevels,
    levelsError,
    bulkUpsertLevelConfigs,
    deleteLevelConfig,
    isSaving,
    saveError,
  } = useConfig();

  const [editedLevels, setEditedLevels] = useState<EditableLevel[] | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const workingLevels: EditableLevel[] = editedLevels ?? levelConfigs.map(({ id, level, name, xpRequired }) => ({ id, level, name, xpRequired }));
  const hasChanges = editedLevels !== null;

  const updateLevel = (index: number, field: keyof EditableLevel, value: string | number) => {
    if (readOnly) return;
    const updated = workingLevels.map(({ id, level, name, xpRequired, isNew }, i) =>
      i === index
        ? { id, level, name, xpRequired, isNew, [field]: field === 'name' ? value : Math.max(0, Number(value) || 0) }
        : { id, level, name, xpRequired, isNew }
    );
    setEditedLevels(updated);
    setSaveSuccess(false);
  };

  const addLevel = () => {
    if (readOnly) return;
    const maxLevel = workingLevels.reduce((m, l) => Math.max(m, l.level), 0);
    const maxXp = workingLevels.reduce((m, l) => Math.max(m, l.xpRequired), 0);
    setEditedLevels([
      ...workingLevels.map(({ id, level, name, xpRequired, isNew }) => ({ id, level, name, xpRequired, isNew })),
      { level: maxLevel + 1, name: `Level ${maxLevel + 1}`, xpRequired: maxXp + 500, isNew: true },
    ]);
    setSaveSuccess(false);
  };

  const removeLevel = async (index: number) => {
    if (readOnly) return;
    const level = workingLevels[index];
    if (level.id && !level.isNew) {
      setDeletingId(level.id);
      const success = await deleteLevelConfig(level.id);
      setDeletingId(null);
      if (!success) return;
    }
    setEditedLevels(workingLevels.filter((_, i) => i !== index).map(({ id, level, name, xpRequired, isNew }) => ({ id, level, name, xpRequired, isNew })));
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    if (!editedLevels) return;
    const success = await bulkUpsertLevelConfigs(
      editedLevels.map(({ level, name, xpRequired }) => ({ level, name, xpRequired }))
    );
    if (success) {
      setEditedLevels(null);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleReset = () => {
    setEditedLevels(null);
    setSaveSuccess(false);
  };

  if (isLoadingLevels) {
    return (
      <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl">
        <CardHeader>
          <Skeleton className="h-8 w-56 bg-[#1E293B]" />
          <Skeleton className="h-4 w-72 bg-[#1E293B]" />
        </CardHeader>
        <CardContent className="space-y-3 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-[72px] bg-[#1E293B] rounded-xl" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl overflow-hidden">
      {/* Header */}
      <CardHeader className="border-b border-[#314158]/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20">
              <TrendingUp className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-white">Level Progression</CardTitle>
              <CardDescription className="text-[#90A1B9]">
                Configure XP thresholds for each employee level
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
            {!readOnly && (
              <span className="text-xs text-[#90A1B9]">
                {workingLevels.length} level{workingLevels.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-3">
        {workingLevels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 rounded-full bg-[#1E293B]/50 mb-4">
              <TrendingUp className="h-8 w-8 text-[#90A1B9]" />
            </div>
            <p className="text-[#90A1B9] font-medium mb-1">No levels configured</p>
            {!readOnly && (
              <p className="text-sm text-[#90A1B9]/60">
                Add your first level to define the progression system
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            {/* Column headers */}
            <div
              className={cn(
                'grid items-center gap-4 px-5 pb-2',
                readOnly
                  ? 'grid-cols-[4rem_1fr_11rem_7rem]'
                  : 'grid-cols-[4rem_1fr_11rem_7rem_3rem]'
              )}
            >
              <span className="text-[11px] font-semibold text-[#90A1B9]/70 uppercase tracking-widest text-center">
                LVL
              </span>
              <span className="text-[11px] font-semibold text-[#90A1B9]/70 uppercase tracking-widest">
                NAME
              </span>
              <span className="text-[11px] font-semibold text-[#90A1B9]/70 uppercase tracking-widest text-center">
                XP REQUIRED
              </span>
              <span className="text-[11px] font-semibold text-[#90A1B9]/70 uppercase tracking-widest text-center">
                GRADE
              </span>
              {!readOnly && <span />}
            </div>

            <AnimatePresence initial={false}>
              {workingLevels.map((level, index) => {
                const gradeColor = getLevelGradeColor(level.level);
                const badgeGlow = getLevelBadgeGlow(level.level);
                const isDeleting = deletingId === level.id;

                return (
                  <motion.div
                    key={`level-${level.level}-${index}`}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: isDeleting ? 0.4 : 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      'grid items-center gap-4 px-5 rounded-xl border transition-all duration-200',
                      'min-h-[72px] py-4',
                      readOnly
                        ? 'grid-cols-[4rem_1fr_11rem_7rem]'
                        : 'grid-cols-[4rem_1fr_11rem_7rem_3rem]',
                      level.isNew
                        ? 'bg-[#7C5CFF]/5 border-[#7C5CFF]/20'
                        : 'bg-[#0B1120]/40 border-[#314158]/20 hover:border-[#314158]/50 hover:bg-[#0B1120]/70'
                    )}
                  >
                    {/* Level number badge — perfectly centered circle */}
                    <div className="flex items-center justify-center">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
                          'bg-[#0F172A] border shadow-sm',
                          badgeGlow
                        )}
                      >
                        <span className="text-sm font-bold text-white leading-none">
                          {level.level}
                        </span>
                      </div>
                    </div>

                    {/* Name input */}
                    <div className="min-w-0 flex items-center">
                      <input
                        type="text"
                        value={level.name}
                        disabled={readOnly}
                        onChange={(e) => updateLevel(index, 'name', e.target.value)}
                        placeholder="Level name"
                        className={cn(
                          'w-full px-3 py-2 bg-transparent text-white text-sm rounded-lg font-medium outline-none',
                          'border-b border-transparent transition-colors placeholder:text-[#90A1B9]/40',
                          !readOnly && 'hover:border-[#314158]/50 focus:border-[#7C5CFF]/50',
                          readOnly && 'cursor-default'
                        )}
                      />
                    </div>

                    {/* XP Required */}
                    <div className="flex items-center justify-center gap-1.5">
                      {!readOnly && (
                        <div className="flex flex-col gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateLevel(index, 'xpRequired', level.xpRequired + 50)}
                            className="text-white/30 hover:text-white/70 transition-colors leading-none"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLevel(index, 'xpRequired', Math.max(0, level.xpRequired - 50))
                            }
                            className="text-white/30 hover:text-white/70 transition-colors leading-none"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                      <input
                        type="number"
                        min={0}
                        value={level.xpRequired}
                        disabled={readOnly}
                        onChange={(e) => updateLevel(index, 'xpRequired', e.target.value)}
                        className={cn(
                          'w-full bg-[#0B1120]/60 border border-[#314158]/30 rounded-lg',
                          'px-3 py-2 text-white text-sm text-center font-mono outline-none',
                          'transition-colors [appearance:textfield]',
                          '[&::-webkit-outer-spin-button]:appearance-none',
                          '[&::-webkit-inner-spin-button]:appearance-none',
                          !readOnly && 'focus:border-[#7C5CFF]/50',
                          readOnly && 'opacity-70 cursor-default'
                        )}
                      />
                      <span className="text-xs text-[#90A1B9] shrink-0 font-medium w-5">XP</span>
                    </div>

                    {/* Grade badge */}
                    <div className="flex items-center justify-center">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap',
                          gradeColor
                        )}
                      >
                        {getLevelGrade(level.level)}
                      </span>
                    </div>

                    {/* Delete */}
                    {!readOnly && (
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => removeLevel(index)}
                          disabled={isSaving || isDeleting}
                          className="p-2 rounded-lg text-[#90A1B9]/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Error */}
        {(saveError || levelsError) && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{saveError || levelsError}</span>
          </div>
        )}

        {/* Actions */}
        {!readOnly && (
          <div className="flex items-center justify-between pt-4 border-t border-[#314158]/20">
            <button
              type="button"
              onClick={addLevel}
              disabled={isSaving}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium border border-[#7C5CFF]/30 text-[#7C5CFF] hover:bg-[#7C5CFF]/10 hover:border-[#7C5CFF]/50 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" />
              Add Level
            </button>

            <div className="flex items-center gap-3">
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
                    Save Levels
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
