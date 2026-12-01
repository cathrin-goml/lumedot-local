import React, { useState, useEffect } from 'react';

interface PerformanceHeaderProps {
  selectedDate?: string;
  onDateApply?: (date: string) => void;
  isLoading?: boolean;
}

const getDefaultUtcDate = () => new Date().toISOString().split('T')[0];

const parseCalendarDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return new Date();
  return new Date(year, month - 1, day);
};

export const PerformanceHeader: React.FC<PerformanceHeaderProps> = ({
  selectedDate,
  onDateApply,
  isLoading = false,
}) => {
  const [todayDate, setTodayDate] = useState<string>(getDefaultUtcDate);
  const activeDateStr = selectedDate ?? todayDate;
  const [draftDate, setDraftDate] = useState<string>(activeDateStr);
  const [prevActiveDate, setPrevActiveDate] = useState<string>(activeDateStr);

  if (prevActiveDate !== activeDateStr) {
    setPrevActiveDate(activeDateStr);
    setDraftDate(activeDateStr);
  }

  useEffect(() => {
    const now = new Date();
    const msUntilMidnight =
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() -
      now.getTime();
    const timer = setTimeout(() => {
      setTodayDate(getDefaultUtcDate());
    }, msUntilMidnight);

    return () => clearTimeout(timer);
  }, [todayDate]);

  const displayDate = parseCalendarDate(activeDateStr);
  const weekday = displayDate.toLocaleDateString(undefined, { weekday: 'long' });
  const formattedDate = displayDate.toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleShowClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDate || isLoading) return;
    onDateApply?.(draftDate);
  };

  const isButtonDisabled = !draftDate || isLoading;

  return (
    <section className="w-full bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 md:p-8 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          {/* Category Badge */}
          <div className="inline-block px-3 py-1 rounded-full bg-[#EEF2FF] text-[#6366F1] text-[11px] font-semibold tracking-wide uppercase mb-4">
            DAILY STORE PERFORMANCE
          </div>

          {/* Main Dynamic Date Title */}
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            <span className="text-slate-900">{weekday} </span>
            <span className="text-[#4F46E5]">, {formattedDate}</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-2 text-sm md:text-base text-slate-500 max-w-4xl">
            Aggregated store performance, traffic metrics, and AI-generated drafts ready for owner review.
          </p>
        </div>

        {/* Choose Date Calendar + Show Button inside the box */}
        <form
          onSubmit={handleShowClick}
          className="flex flex-wrap items-center gap-2.5 self-start lg:self-center bg-slate-50/80 border border-slate-200/80 rounded-xl p-2"
        >
          <label
            htmlFor="report-date-picker"
            className="text-xs font-medium text-slate-500 pl-1.5"
          >
            Choose Date
          </label>
          <input
            id="report-date-picker"
            type="date"
            disabled={isLoading}
            value={draftDate}
            onChange={(e) => setDraftDate(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
          />
          <button
            type="submit"
            disabled={isButtonDisabled}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            {isLoading && (
              <svg
                className="w-3.5 h-3.5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            )}
            <span>{isLoading ? 'Loading...' : 'Show'}</span>
          </button>
        </form>
      </div>
    </section>
  );
};
