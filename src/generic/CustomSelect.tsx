
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  menuAlign?: 'left' | 'right';
  disabled?: boolean
}

export default function CustomSelect({
  value,
  options,
  onChange,
  placeholder = 'Select option',
  className = '',
  menuAlign = 'left',
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(
    option => option.value === value
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`relative min-w-0 ${className}`}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(previous => !previous)}
        className={`flex w-full items-center justify-between gap-3
          rounded-xl border bg-white px-4 py-3 text-sm
          transition-all duration-200 outline-none
          ${disabled
            ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60'
            : open
                ? 'border-indigo-400 ring-4 ring-indigo-50 shadow-sm'
                : 'border-slate-200 hover:border-indigo-200 hover:shadow-sm'
            }`}
      >
        <span className="truncate font-medium text-slate-700">
          {selectedOption?.label ?? placeholder}
        </span>

        <ChevronDown
          size={17}
          className={`shrink-0 text-slate-400 transition-transform duration-200
            ${open ? 'rotate-180 text-indigo-600' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute top-full z-50 mt-2
            max-h-72 w-full min-w-[180px]
            max-w-[calc(100vw-2rem)]
            overflow-x-hidden overflow-y-auto
            rounded-xl border border-slate-200 bg-white
            p-1.5 shadow-sm shadow-slate-200/50
            animate-in fade-in slide-in-from-top-1 duration-150
            ${
              menuAlign === 'right'
                ? 'right-0'
                : 'left-0'
            }`}
        >
          {options.map(option => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between
                  gap-3 rounded-lg px-3 py-2.5 text-left
                  text-sm transition-colors
                  ${
                    isSelected
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <span className="truncate">
                  {option.label}
                </span>

                {isSelected && (
                  <Check
                    size={16}
                    className="shrink-0 text-indigo-600"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
