'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FilterOption<T = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  color?: string;
  badge?: string;
}

interface FilterDropdownProps<T = string> {
  value: T | null;
  onChange: (value: T | null) => void;
  options: FilterOption<T>[];
  placeholder?: string;
  allLabel?: string;
  allValue?: T | null;
  allIcon?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  width?: string;
}

export function FilterDropdown<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  allLabel = 'All',
  allValue = null,
  allIcon,
  icon,
  disabled = false,
  width = 'w-full',
}: FilterDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isAllSelected = value === allValue || value === '' || value === undefined;
  const selectedOption = isAllSelected
    ? null
    : options.find((o) => o.value === value);

  // Include "All" as first option
  const allOptions: FilterOption<T>[] = [
    {
      value: allValue as T,
      label: allLabel,
      icon: allIcon,
    },
    ...options,
  ];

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

      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (isOpen) {
            const option = allOptions[highlightedIndex];
            if (option) {
              onChange(option.value);
              setIsOpen(false);
            }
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
              prev < allOptions.length - 1 ? prev + 1 : prev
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
          setHighlightedIndex(allOptions.length - 1);
          break;
      }
    },
    [isOpen, highlightedIndex, allOptions, onChange, disabled]
  );

  const handleSelect = (optionValue: T | null, index: number) => {
    onChange(optionValue);
    setIsOpen(false);
    setHighlightedIndex(index);
    buttonRef.current?.focus();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(allValue);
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
          selectedOption && 'border-[#6366F1]/20 bg-[#6366F1]/5',
          disabled
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:border-white/20 hover:bg-[#1E293B]/60 cursor-pointer'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Icon */}
          {selectedOption?.icon ? (
            <span
              className={cn(
                'shrink-0 transition-colors',
                selectedOption.color || 'text-[#90A1B9]'
              )}
            >
              {selectedOption.icon}
            </span>
          ) : icon ? (
            <span className="shrink-0 text-[#62748E]">{icon}</span>
          ) : null}

          {/* Label */}
          <span
            className={cn(
              'text-sm font-medium truncate transition-colors',
              selectedOption ? 'text-white' : 'text-[#90A1B9]'
            )}
          >
            {selectedOption?.label || placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Clear Button */}
          {selectedOption && (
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

          {/* Chevron */}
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
              'shadow-[0_8px_32px_rgba(99,102,241,0.15)]',
              'overflow-hidden'
            )}
            style={{
              boxShadow:
                '0 8px 32px rgba(99, 102, 241, 0.15), 0 2px 8px rgba(0, 0, 0, 0.3)',
            }}
          >
            <div className="p-1.5 space-y-0.5">
              {allOptions.map((option, index) => {
                const isSelected =
                  (option.value === allValue && isAllSelected) ||
                  (option.value !== allValue && value === option.value);
                const isHighlighted = highlightedIndex === index;

                return (
                  <motion.button
                    key={String(option.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(option.value, index)}
                    onMouseEnter={() => setHighlightedIndex(index)}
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
                        ? 'bg-[#6366F1]/15 text-purple-400'
                        : 'text-[#90A1B9] hover:text-white'
                    )}
                  >
                    {/* Icon */}
                    {option.icon && (
                      <span
                        className={cn(
                          'shrink-0 transition-colors',
                          isSelected ? option.color || 'text-purple-400' : 'text-[#62748E]'
                        )}
                      >
                        {option.icon}
                      </span>
                    )}

                    {/* Label */}
                    <span className="flex-1 text-left font-medium truncate">
                      {option.label}
                    </span>

                    {/* Checkmark */}
                    <motion.div
                      initial={false}
                      animate={{
                        scale: isSelected ? 1 : 0.8,
                        opacity: isSelected ? 1 : 0,
                      }}
                      transition={{ duration: 0.15 }}
                      className="shrink-0 h-5 w-5 rounded-full bg-purple-500/20 flex items-center justify-center"
                    >
                      <Check className="h-3 w-3 text-purple-400" />
                    </motion.div>
                  </motion.button>
                );
              })}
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
