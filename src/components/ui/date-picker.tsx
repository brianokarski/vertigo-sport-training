"use client";

import { useState, useRef, useEffect } from "react";

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function DatePicker({ value, onChange, placeholder = "Select date", hasError }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value + "T12:00:00");
    return new Date();
  });
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  // Update view when value changes externally (adjust state during render)
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (value) setViewDate(new Date(value + "T12:00:00"));
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  // Get days in month
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  
  // Monday = 0, Sunday = 6
  let startDayOfWeek = firstDay.getDay() - 1;
  if (startDayOfWeek < 0) startDayOfWeek = 6;

  const weeks: (number | null)[][] = [];
  let currentWeek: (number | null)[] = [];
  
  // Fill empty days at start
  for (let i = 0; i < startDayOfWeek; i++) {
    currentWeek.push(null);
  }
  
  // Fill days
  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  
  // Fill remaining days
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  function prevMonth() {
    setViewDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setViewDate(new Date(year, month + 1, 1));
  }

  function selectDay(day: number) {
    const selected = new Date(year, month, day);
    const yyyy = selected.getFullYear();
    const mm = String(selected.getMonth() + 1).padStart(2, "0");
    const dd = String(selected.getDate()).padStart(2, "0");
    onChange(`${yyyy}-${mm}-${dd}`);
    setOpen(false);
  }

  function formatDisplay(val: string) {
    if (!val) return "";
    const d = new Date(val + "T12:00:00");
    return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`;
  }

  const selectedDay = value ? new Date(value + "T12:00:00").getDate() : null;
  const selectedMonth = value ? new Date(value + "T12:00:00").getMonth() : null;
  const selectedYear = value ? new Date(value + "T12:00:00").getFullYear() : null;
  const isSelectedMonth = selectedMonth === month && selectedYear === year;

  return (
    <div ref={containerRef} className="relative">
      {/* Input display */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full h-10 text-left border border-dashed px-3 py-2 text-sm outline-none transition-colors ${
          hasError 
            ? "border-red-400 bg-red-50" 
            : "border-neutral-300 bg-transparent hover:border-neutral-400 focus:border-neutral-900"
        }`}
      >
        {value ? (
          <span className="text-neutral-900">{formatDisplay(value)}</span>
        ) : (
          <span className="text-neutral-400">{placeholder}</span>
        )}
      </button>

      {/* Dropdown calendar */}
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-neutral-200 shadow-lg p-4 min-w-[280px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={prevMonth}
              className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              ←
            </button>
            <div className="heading-lg text-[14px] tracking-wide">
              {MONTHS[month].toUpperCase()} {year}
            </div>
            <button
              type="button"
              onClick={nextMonth}
              className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              →
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map((d, i) => (
              <div key={i} className="text-center text-[10px] text-neutral-400 font-medium py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="space-y-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7 gap-1">
                {week.map((day, di) => {
                  if (day === null) {
                    return <div key={di} className="w-8 h-8" />;
                  }
                  const isSelected = isSelectedMonth && day === selectedDay;
                  return (
                    <button
                      key={di}
                      type="button"
                      onClick={() => selectDay(day)}
                      className={`w-8 h-8 text-sm transition-colors ${
                        isSelected
                          ? "bg-neutral-900 text-white"
                          : "text-neutral-700 hover:bg-neutral-100"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Clear button */}
          {value && (
            <button
              type="button"
              onClick={() => { onChange(""); setOpen(false); }}
              className="mt-4 w-full text-xs text-neutral-400 hover:text-neutral-600 py-2 border-t border-neutral-100"
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}
