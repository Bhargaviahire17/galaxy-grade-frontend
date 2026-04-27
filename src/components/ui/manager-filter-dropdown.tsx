'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Search, ChevronDown, X, Users, UserCheck } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import type { UserRole } from '@/lib/types';

interface ManagerOption {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface ManagerFilterDropdownProps {
  value: string | null;
  onChange: (managerId: string | null) => void;
  options: ManagerOption[];
  disabled?: boolean;
  placeholder?: string;
  allLabel?: string;
  width?: string;
}

const ROLE_COLORS: Record<UserRole, { bg: string; text: string; border: string }> = {
  ADMIN: { bg: 'bg-purple-500/20', text: 'text-purple-300', border: 'border-purple-500/30' },
  HEAD: { bg: 'bg-blue-500/20', text: 'text-blue-300', border: 'border-blue-500/30' },
  LEAD: { bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500/30' },
  EMPLOYEE: { bg: 'bg-gray-500/20', text: 'text-gray-300', border: 'border-gray-500/30' },
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Admin',
  HEAD: 'Head',
  LEAD: 'Lead',
  EMPLOYEE: 'Employee',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function ManagerFilterDropdown({
  value,
  onChange,
  options,
  disabled = false,
  placeholder = 'All Managers',
  allLabel = 'All Managers',
  width = 'w-full',
}: ManagerFilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedManager = options.find((m) => m.id === value);

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase();
    return options.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.email.toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  // Reset highlighted index when filtered options change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredOptions.length]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;

      // Handle typing to search when dropdown is closed
      if (!isOpen && e.key.length === 1 && e.key.match(/[a-zA-Z0-9]/)) {
        setIsOpen(true);
        return;
      }

      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          if (isOpen) {
            if (highlightedIndex === 0 && !value) {
              // "All" is selected
              onChange(null);
              setIsOpen(false);
            } else {
              const option = filteredOptions[highlightedIndex - 1];
              if (option) {
                onChange(option.id);
                setIsOpen(false);
              }
            }
          } else {
            setIsOpen(true);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          buttonRef.current?.focus();
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
          } else {
            setHighlightedIndex((prev) =>
              prev < filteredOptions.length ? prev + 1 : prev
            );
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (isOpen) {
            setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          }
          break;
        case 'Home':
          e.preventDefault();
          setHighlightedIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setHighlightedIndex(filteredOptions.length);
          break;
        case 'Tab':
          if (isOpen) {
            setIsOpen(false);
          }
          break;
      }
    },
    [isOpen, highlightedIndex, filteredOptions, onChange, disabled, value]
  );

  const handleSelect = (managerId: string | null, index: number) => {
    onChange(managerId);
    setIsOpen(false);
    setHighlightedIndex(index);
    buttonRef.current?.focus();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    buttonRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={cn('relative', width)}>
      {/* Trigger Button */}
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        whileHover={{ scale: disabled ? 1 : 1.01 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        className={cn(
          'w-full flex items-center justify-between gap-2',
          'px-4 py-2.5 rounded-2xl',
          'bg-[#0B1120]/60 backdrop-blur-sm',
          'border border-white/10',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1]/30',
          isOpen && 'ring-2 ring-[#6366F1]/30 border-[#6366F1]/30',
          selectedManager && 'border-[#6366F1]/20 bg-[#6366F1]/5',
          disabled
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:border-white/20 hover:bg-[#1E293B]/60 cursor-pointer'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {selectedManager ? (
            <>
              <Avatar className="h-6 w-6 border border-white/10">
                <AvatarFallback
                  className={cn(
                    'text-[10px] font-medium',
                    ROLE_COLORS[selectedManager.role].bg,
                    ROLE_COLORS[selectedManager.role].text
                  )}
                >
                  {getInitials(selectedManager.name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-white truncate">
                {selectedManager.name}
              </span>
            </>
          ) : (
            <>
              <Users className="h-4 w-4 text-[#62748E] shrink-0" />
              <span className="text-sm font-medium text-[#90A1B9]">{placeholder}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {selectedManager && (
            <motion.button
              type="button"
              onClick={handleClear}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                'p-0.5 rounded-full',
                'text-[#62748E] hover:text-white hover:bg-white/10',
                'transition-colors duration-150'
              )}
            >
              <X className="h-3 w-3" />
            </motion.button>
          )}
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <ChevronDown className="h-4 w-4 text-[#62748E]" />
          </motion.div>
        </div>
      </motion.button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="listbox"
            aria-label={placeholder}
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={cn(
              'absolute z-50 w-full mt-2',
              'bg-[#0B1120]/95 backdrop-blur-xl',
              'border border-white/10',
              'rounded-xl',
              'overflow-hidden'
            )}
            style={{
              boxShadow:
                '0 8px 32px rgba(99, 102, 241, 0.15), 0 2px 8px rgba(0, 0, 0, 0.3)',
            }}
          >
            {/* Search Input */}
            <div className="p-2 border-b border-white/5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search manager..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setIsOpen(false);
                      buttonRef.current?.focus();
                    }
                  }}
                  className={cn(
                    'pl-9 pr-3 py-1.5 h-9',
                    'bg-[#1E293B]/60 border-white/5',
                    'text-sm text-white placeholder:text-[#62748E]',
                    'rounded-lg',
                    'focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1]/30'
                  )}
                />
              </div>
            </div>

            {/* Options List */}
            <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
              {/* All Managers Option */}
              <motion.button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => handleSelect(null, 0)}
                onMouseEnter={() => setHighlightedIndex(0)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={cn(
                  'w-full flex items-center gap-3',
                  'px-3 py-2 rounded-lg',
                  'text-sm',
                  'transition-colors duration-150',
                  'focus:outline-none',
                  highlightedIndex === 0 && 'bg-[#1E293B]',
                  !value
                    ? 'bg-[#6366F1]/15 text-purple-400'
                    : 'text-[#90A1B9] hover:text-white'
                )}
              >
                <div className="h-7 w-7 rounded-full bg-[#1E293B] border border-white/10 flex items-center justify-center">
                  <Users className="h-3.5 w-3.5 text-[#62748E]" />
                </div>
                <span className="flex-1 text-left font-medium">{allLabel}</span>
                {!value && (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="shrink-0 h-5 w-5 rounded-full bg-purple-500/20 flex items-center justify-center"
                  >
                    <UserCheck className="h-3 w-3 text-purple-400" />
                  </motion.div>
                )}
              </motion.button>

              {filteredOptions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 px-4">
                  <div className="h-10 w-10 rounded-full bg-[#1E293B]/50 flex items-center justify-center mb-2">
                    <Users className="h-4 w-4 text-[#62748E]" />
                  </div>
                  <p className="text-sm text-[#90A1B9] text-center">
                    {searchQuery ? `No matches for "${searchQuery}"` : 'No managers available'}
                  </p>
                </div>
              ) : (
                filteredOptions.map((option, index) => {
                  const isSelected = value === option.id;
                  const isHighlighted = highlightedIndex === index + 1;
                  const roleColor = ROLE_COLORS[option.role];

                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option.id, index + 1)}
                      onMouseEnter={() => setHighlightedIndex(index + 1)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={cn(
                        'w-full flex items-center gap-3',
                        'px-3 py-2 rounded-lg',
                        'text-sm',
                        'transition-colors duration-150',
                        'focus:outline-none',
                        isHighlighted && 'bg-[#1E293B]',
                        isSelected
                          ? 'bg-[#6366F1]/15'
                          : 'hover:bg-[#1E293B]/50'
                      )}
                    >
                      {/* Avatar */}
                      <Avatar
                        className={cn(
                          'h-7 w-7 border transition-all duration-200',
                          isSelected ? roleColor.border : 'border-white/10'
                        )}
                      >
                        <AvatarFallback
                          className={cn('text-[10px] font-medium', roleColor.bg, roleColor.text)}
                        >
                          {getInitials(option.name)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="flex-1 text-left min-w-0">
                        <p
                          className={cn(
                            'font-medium truncate transition-colors',
                            isSelected ? 'text-white' : 'text-[#90A1B9]'
                          )}
                        >
                          {option.name}
                        </p>
                        <p className="text-xs text-[#62748E] truncate">{option.email}</p>
                      </div>

                      {/* Role Badge */}
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-full shrink-0',
                          roleColor.bg,
                          roleColor.text
                        )}
                      >
                        {ROLE_LABELS[option.role]}
                      </span>

                      {/* Selection Indicator */}
                      <motion.div
                        initial={false}
                        animate={{
                          scale: isSelected ? 1 : 0.8,
                          opacity: isSelected ? 1 : 0,
                        }}
                        transition={{ duration: 0.15 }}
                        className="shrink-0 h-5 w-5 rounded-full bg-purple-500/20 flex items-center justify-center"
                      >
                        <UserCheck className="h-3 w-3 text-purple-400" />
                      </motion.div>
                    </motion.button>
                  );
                })
              )}
            </div>

            {/* Bottom gradient line */}
            <div
              className="absolute bottom-0 left-0 right-0 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
