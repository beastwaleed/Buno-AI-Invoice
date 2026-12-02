"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  keywords?: string;
}

interface MobileFriendlySelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  title?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  ariaLabel?: string;
  buttonClassName?: string;
  icon?: React.ReactNode;
  compact?: boolean;
  align?: "left" | "right";
}

export const MobileFriendlySelect: React.FC<MobileFriendlySelectProps> = ({
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  title = "Select option",
  searchPlaceholder = "Search...",
  searchable,
  ariaLabel,
  buttonClassName,
  icon,
  compact = false,
  align = "left",
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const shouldShowSearch = searchable ?? options.length > 6;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const haystack = `${opt.label} ${opt.value} ${opt.description || ""} ${
        opt.badge || ""
      } ${opt.keywords || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    // Focus search input gently on larger screens so typing filters right away without forcing mobile virtual keyboard jump unless tapped
    if (shouldShowSearch && window.innerWidth >= 640) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 40);
      return () => {
        clearTimeout(t);
        window.removeEventListener("keydown", onKeyDown);
      };
    }

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, shouldShowSearch]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div className="relative w-full min-w-0" ref={containerRef}>
      <button
        type="button"
        aria-label={ariaLabel || title}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={
          buttonClassName ||
          `w-full min-w-0 flex items-center justify-between gap-2 text-left rounded-lg border border-[#E8E8E5] bg-white text-[#202124] hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#4468E8]/20 transition-colors ${
            compact ? "min-h-[36px] px-2.5 py-1.5 text-xs" : "min-h-[42px] px-3 py-2 text-xs"
          }`
        }
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="shrink-0">{icon}</span>}
          <span
            className={`truncate font-medium ${
              selectedOption ? "text-[#202124]" : "text-[#70757A]"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#70757A] shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#4468E8]" : ""
          }`}
        />
      </button>

      {open && (
        <>
          {/* Mobile dark dim + Desktop transparent click-away */}
          <div
            className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none"
            onClick={() => setOpen(false)}
          />

          {/* Responsive Picker: Smooth Bottom Sheet on Mobile (< sm), Anchored Popover on Desktop (sm+) */}
          <div
            role="dialog"
            aria-label={title}
            className={`fixed inset-x-0 bottom-0 z-[71] max-h-[78vh] rounded-t-2xl bg-white border-t sm:border border-[#E8E8E5] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:animate-none duration-150 sm:absolute sm:inset-auto sm:top-full sm:mt-1.5 sm:rounded-xl sm:max-h-[320px] sm:min-w-[220px] sm:w-full sm:max-w-[360px] ${
              align === "right" ? "sm:right-0 sm:left-auto" : "sm:left-0 sm:right-auto"
            }`}
          >
            {/* Mobile Drag Handle Pill */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
              <span className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header (visible cleanly on mobile, compact on desktop if title needed) */}
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#F0F0EE] sm:hidden shrink-0">
              <span className="text-sm font-semibold text-[#202124] truncate">
                {title}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dropdown"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#70757A] hover:bg-[#F5F5F3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Filter Bar */}
            {shouldShowSearch && (
              <div className="p-2.5 border-b border-[#F0F0EE] bg-[#FAFAF8] shrink-0">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-[#70757A] absolute left-3 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full min-h-[38px] pl-8 pr-8 py-1.5 text-xs rounded-lg border border-[#E8E8E5] bg-white text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#4468E8]/20"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2 p-1 text-[#70757A] hover:text-[#202124]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Options List */}
            <div
              role="listbox"
              aria-label={title}
              className="overflow-y-auto overscroll-contain p-1.5 pb-6 sm:pb-1.5 divide-y divide-[#F5F5F3]"
            >
              {filteredOptions.length === 0 ? (
                <div className="py-8 px-4 text-center text-xs text-[#70757A]">
                  No matching options found
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={`${opt.value}-${opt.label}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(opt.value)}
                      className={`w-full min-h-[46px] sm:min-h-[38px] px-3 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors ${
                        isSelected
                          ? "bg-[#EEF2FF] text-[#4468E8]"
                          : "hover:bg-[#FAFAF8] text-[#202124] active:bg-[#F1F5F9]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`text-xs sm:text-xs truncate ${
                              isSelected ? "font-semibold text-[#4468E8]" : "font-medium"
                            }`}
                          >
                            {opt.label}
                          </span>
                          {opt.badge && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 shrink-0">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.description && (
                          <p className="text-[11px] text-[#70757A] truncate mt-0.5">
                            {opt.description}
                          </p>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#4468E8] shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
