'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, Shield, User, Users, Crown } from 'lucide-react';
import type { UserRole } from '@/lib/types';

interface RoleOption {
  value: UserRole;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
}

interface RoleDropdownProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
  options: UserRole[];
  disabled?: boolean;
  placeholder?: string;
}

const ROLE_CONFIG: Record<UserRole, RoleOption> = {
  ADMIN: {
    value: 'ADMIN',
    label: 'Admin',
    description: 'Full system access',
    icon: <Crown className="h-4 w-4" />,
    color: '#8B5CF6',
    gradient: 'from-purple-500 to-violet-600',
  },
  HEAD: {
    value: 'HEAD',
    label: 'Head',
    description: 'Department management',
    icon: <Shield className="h-4 w-4" />,
    color: '#3B82F6',
    gradient: 'from-blue-500 to-cyan-600',
  },
  LEAD: {
    value: 'LEAD',
    label: 'Lead',
    description: 'Team leadership',
    icon: <Users className="h-4 w-4" />,
    color: '#10B981',
    gradient: 'from-emerald-500 to-teal-600',
  },
  EMPLOYEE: {
    value: 'EMPLOYEE',
    label: 'Employee',
    description: 'Standard access',
    icon: <User className="h-4 w-4" />,
    color: '#6B7280',
    gradient: 'from-gray-500 to-slate-600',
  },
};

export function RoleDropdown({
  value,
  onChange,
  options,
  disabled = false,
  placeholder = 'Select role...',
}: RoleDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const availableOptions = options.map((role) => ROLE_CONFIG[role]);
  const selectedOption = ROLE_CONFIG[value];

  // Calculate dropdown position when opening
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8, // 8px gap
        left: rect.left,
        width: rect.width,
      });
    } else {
      setDropdownPosition(null);
    }
  }, [isOpen]);

  // Close dropdown when clicking outside (works with portal)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Check if click is outside both the trigger and the dropdown
      const isOutsideTrigger = containerRef.current && !containerRef.current.contains(target);
      const isOutsideDropdown = !(target as Element)?.closest('[data-role-dropdown]');
      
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
        case ' ':
          e.preventDefault();
          if (isOpen) {
            onChange(availableOptions[highlightedIndex].value);
            setIsOpen(false);
          } else {
            setIsOpen(true);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
          } else {
            setHighlightedIndex((prev) =>
              prev < availableOptions.length - 1 ? prev + 1 : prev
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
          setHighlightedIndex(availableOptions.length - 1);
          break;
      }
    },
    [isOpen, highlightedIndex, availableOptions, onChange, disabled]
  );

  const handleSelect = (role: UserRole, index: number) => {
    onChange(role);
    setIsOpen(false);
    setHighlightedIndex(index);
    buttonRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn(
          'w-full flex items-center justify-between gap-3',
          'px-4 py-3 rounded-2xl',
          'bg-[#1E293B]/60 backdrop-blur-sm',
          'border border-[#314158]/50',
          'transition-all duration-300 ease-out',
          'focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1]/50',
          disabled
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:border-[#6366F1]/30 hover:bg-[#1E293B]/80 cursor-pointer'
        )}
      >
        {selectedOption ? (
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'h-8 w-8 rounded-xl flex items-center justify-center',
                'bg-linear-to-br',
                selectedOption.gradient,
                'shadow-lg transition-transform duration-300'
              )}
              style={{
                boxShadow: `0 4px 14px ${selectedOption.color}30`,
              }}
            >
              <span className="text-white">{selectedOption.icon}</span>
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-white">{selectedOption.label}</p>
              <p className="text-xs text-[#90A1B9]">{selectedOption.description}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-[#62748E]">{placeholder}</span>
        )}

        <ChevronDown
          className={cn(
            'h-4 w-4 text-[#62748E] transition-transform duration-300',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Dropdown Menu - Rendered via Portal to avoid modal clipping */}
      {isOpen && dropdownPosition && typeof window !== 'undefined' && createPortal(
        <div
          data-role-dropdown
          role="listbox"
          aria-label="Select role"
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
          <div className="p-2 space-y-1">
            {availableOptions.map((option, index) => {
              const isSelected = value === option.value;
              const isHighlighted = highlightedIndex === index;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option.value, index)}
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
                  {/* Icon */}
                  <div
                    className={cn(
                      'h-9 w-9 rounded-xl flex items-center justify-center',
                      'bg-linear-to-br',
                      option.gradient,
                      'transition-all duration-300',
                      isSelected || isHighlighted ? 'scale-110' : 'scale-100',
                      isSelected && 'ring-2 ring-white/30'
                    )}
                    style={{
                      boxShadow:
                        isSelected || isHighlighted
                          ? `0 4px 16px ${option.color}50`
                          : `0 2px 8px ${option.color}20`,
                    }}
                  >
                    <span className="text-white">{option.icon}</span>
                  </div>

                  {/* Text */}
                  <div className="flex-1 text-left">
                    <p
                      className={cn(
                        'text-sm font-medium transition-colors',
                        isSelected ? 'text-white' : 'text-[#90A1B9]'
                      )}
                    >
                      {option.label}
                    </p>
                    <p className="text-xs text-[#62748E]">{option.description}</p>
                  </div>

                  {/* Checkmark */}
                  <div
                    className={cn(
                      'h-5 w-5 rounded-full flex items-center justify-center',
                      'transition-all duration-200',
                      isSelected
                        ? 'bg-emerald-500/20 opacity-100'
                        : 'opacity-0 scale-75'
                    )}
                  >
                    <Check className="h-3 w-3 text-emerald-400" />
                  </div>
                </button>
              );
            })}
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
