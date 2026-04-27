'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Search, ChevronDown, X, UserCheck, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import type { UserRole } from '@/lib/types';

interface ManagerOption {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface ManagerDropdownProps {
  value: string | null;
  onChange: (managerId: string | null) => void;
  options: ManagerOption[];
  disabled?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  clearable?: boolean;
}

const ROLE_COLORS: Record<UserRole, { bg: string; text: string; glow: string }> = {
  ADMIN: { bg: 'bg-purple-500/20', text: 'text-purple-300', glow: 'rgba(139,92,246,0.3)' },
  HEAD: { bg: 'bg-blue-500/20', text: 'text-blue-300', glow: 'rgba(59,130,246,0.3)' },
  LEAD: { bg: 'bg-emerald-500/20', text: 'text-emerald-300', glow: 'rgba(16,185,129,0.3)' },
  EMPLOYEE: { bg: 'bg-gray-500/20', text: 'text-gray-300', glow: 'rgba(107,114,128,0.3)' },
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

export function ManagerDropdown({
  value,
  onChange,
  options,
  disabled = false,
  placeholder = 'Select manager...',
  emptyMessage = 'No managers available',
  clearable = true,
}: ManagerDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number } | null>(null);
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
        m.email.toLowerCase().includes(query) ||
        ROLE_LABELS[m.role].toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  // Reset highlighted index when filtered options change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredOptions.length]);

  // Calculate dropdown position when opening
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8, // 8px gap
        left: rect.left,
        width: rect.width,
      });
      // Focus search input after position is set
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
      setDropdownPosition(null);
    }
  }, [isOpen]);

  // Close dropdown when clicking outside (works with portal)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Check if click is outside both the trigger and the dropdown
      const isOutsideTrigger = containerRef.current && !containerRef.current.contains(target);
      const isOutsideDropdown = !(target as Element)?.closest('[data-manager-dropdown]');
      
      if (isOutsideTrigger && isOutsideDropdown) {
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

      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          if (isOpen) {
            const option = filteredOptions[highlightedIndex];
            if (option) {
              onChange(option.id);
              setIsOpen(false);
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
              prev < filteredOptions.length - 1 ? prev + 1 : prev
            );
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (isOpen) {
            setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          }
          break;
        case 'Tab':
          if (isOpen) {
            setIsOpen(false);
          }
          break;
      }
    },
    [isOpen, highlightedIndex, filteredOptions, onChange, disabled]
  );

  const handleSelect = (managerId: string, index: number) => {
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
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Area - sibling buttons, NOT nested */}
      <div
        className={cn(
          'flex items-center w-full',
          'px-4 py-3 rounded-2xl',
          'bg-[#1E293B]/60 backdrop-blur-sm',
          'border border-[#314158]/50',
          'transition-all duration-300 ease-out',
          'focus-within:ring-2 focus-within:ring-[#6366F1]/50 focus-within:border-[#6366F1]/50',
          disabled
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:border-[#6366F1]/30 hover:bg-[#1E293B]/80'
        )}
      >
        {/* Main Trigger Button */}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          className="flex-1 flex items-center justify-between gap-3 focus:outline-none min-w-0"
        >
          {selectedManager ? (
            <div className="flex items-center gap-3 min-w-0">
              <Avatar
                className="h-9 w-9 border-2 shrink-0"
                style={{
                  borderColor: ROLE_COLORS[selectedManager.role].glow,
                  boxShadow: `0 2px 10px ${ROLE_COLORS[selectedManager.role].glow}`,
                }}
              >
                <AvatarFallback
                  className={cn(
                    'text-xs font-medium',
                    ROLE_COLORS[selectedManager.role].bg,
                    ROLE_COLORS[selectedManager.role].text
                  )}
                >
                  {getInitials(selectedManager.name)}
                </AvatarFallback>
              </Avatar>
              <div className="text-left min-w-0 flex-1">
                <p className="text-sm font-medium text-white truncate">
                  {selectedManager.name}
                </p>
                <p className="text-xs text-[#90A1B9] truncate">{selectedManager.email}</p>
              </div>
              <span
                className={cn(
                  'text-xs px-2 py-0.5 rounded-full shrink-0',
                  ROLE_COLORS[selectedManager.role].bg,
                  ROLE_COLORS[selectedManager.role].text
                )}
              >
                {ROLE_LABELS[selectedManager.role]}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-[#314158]/50 flex items-center justify-center shrink-0">
                <Users className="h-4 w-4 text-[#62748E]" />
              </div>
              <span className="text-sm text-[#62748E] truncate">{placeholder}</span>
            </div>
          )}

          <ChevronDown
            className={cn(
              'h-4 w-4 text-[#62748E] transition-transform duration-300 shrink-0',
              isOpen && 'rotate-180'
            )}
          />
        </button>

        {/* Clear Button - separate sibling, NOT nested */}
        {clearable && selectedManager && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className={cn(
              'ml-2 p-1.5 rounded-full shrink-0',
              'text-[#62748E] hover:text-white hover:bg-[#314158]/50',
              'transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            aria-label="Clear selection"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Dropdown Menu - Rendered via Portal to avoid modal clipping */}
      {isOpen && dropdownPosition && typeof window !== 'undefined' && createPortal(
        <div
          data-manager-dropdown
          role="listbox"
          aria-label="Select manager"
          style={{
            position: 'fixed',
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            width: dropdownPosition.width,
            zIndex: 9999,
          }}
          className={cn(
            'bg-[#0B1120]/98 backdrop-blur-xl',
            'border border-[#314158]/50',
            'rounded-2xl',
            'shadow-[0_8px_32px_rgba(0,0,0,0.4)]',
            'overflow-hidden',
            'animate-in fade-in slide-in-from-top-2 duration-200'
          )}
        >
          {/* Search Input */}
          <div className="p-3 border-b border-[#314158]/30">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder="Search managers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setIsOpen(false);
                    buttonRef.current?.focus();
                  }
                }}
                className={cn(
                  'pl-9 pr-3 py-2 h-10',
                  'bg-[#1E293B]/60 border-[#314158]/50',
                  'text-white placeholder:text-[#62748E]',
                  'rounded-xl',
                  'focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1]/50'
                )}
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-70 overflow-y-auto p-2 space-y-1">
            {filteredOptions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 px-4">
                <div className="h-12 w-12 rounded-full bg-[#314158]/30 flex items-center justify-center mb-3">
                  <UserCheck className="h-5 w-5 text-[#62748E]" />
                </div>
                <p className="text-sm text-[#90A1B9] text-center">{emptyMessage}</p>
                {searchQuery && (
                  <p className="text-xs text-[#62748E] mt-1">
                    No matches for &quot;{searchQuery}&quot;
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* No Manager Option */}
                {clearable && (
                  <button
                    type="button"
                    role="option"
                    aria-selected={!value}
                    onClick={() => handleSelect('', 0)}
                    className={cn(
                      'w-full flex items-center gap-3',
                      'px-3 py-3 rounded-xl',
                      'transition-all duration-200',
                      'focus:outline-none',
                      !value ? 'bg-[#6366F1]/20' : 'hover:bg-[#6366F1]/10'
                    )}
                  >
                    <div className="h-9 w-9 rounded-xl bg-[#314158]/50 flex items-center justify-center">
                      <Users className="h-4 w-4 text-[#62748E]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-white">No Manager</p>
                      <p className="text-xs text-[#62748E]">Leave unassigned</p>
                    </div>
                    {!value && (
                      <div className="h-5 w-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <UserCheck className="h-3 w-3 text-emerald-400" />
                      </div>
                    )}
                  </button>
                )}

                {filteredOptions.map((option, index) => {
                  const isSelected = value === option.id;
                  const isHighlighted = highlightedIndex === index;
                  const roleColor = ROLE_COLORS[option.role];

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option.id, index)}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      className={cn(
                        'w-full flex items-center gap-3',
                        'px-3 py-3 rounded-xl',
                        'transition-all duration-200',
                        'focus:outline-none',
                        isHighlighted && 'bg-[#6366F1]/10',
                        isSelected && 'bg-[#6366F1]/20'
                      )}
                    >
                      {/* Avatar */}
                      <Avatar
                        className="h-9 w-9 border-2 transition-all duration-300"
                        style={{
                          borderColor: isSelected || isHighlighted ? roleColor.glow : 'transparent',
                          boxShadow:
                            isSelected || isHighlighted
                              ? `0 4px 14px ${roleColor.glow}`
                              : 'none',
                          transform: isSelected || isHighlighted ? 'scale(1.05)' : 'scale(1)',
                        }}
                      >
                        <AvatarFallback
                          className={cn('text-xs font-medium', roleColor.bg, roleColor.text)}
                        >
                          {getInitials(option.name)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="flex-1 text-left min-w-0">
                        <p
                          className={cn(
                            'text-sm font-medium truncate transition-colors',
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
                          'text-xs px-2 py-0.5 rounded-full shrink-0',
                          roleColor.bg,
                          roleColor.text
                        )}
                      >
                        {ROLE_LABELS[option.role]}
                      </span>

                      {/* Selection Indicator */}
                      <div
                        className={cn(
                          'h-5 w-5 rounded-full flex items-center justify-center transition-all duration-200',
                          isSelected
                            ? 'bg-emerald-500/20 opacity-100'
                            : 'opacity-0 scale-75'
                        )}
                      >
                        <UserCheck className="h-3 w-3 text-emerald-400" />
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>

          {/* Bottom glow effect */}
          <div
            className="absolute bottom-0 left-0 right-0 h-px"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(99,102,241,0.3), transparent)',
            }}
          />
        </div>,
        document.body
      )}
    </div>
  );
}
