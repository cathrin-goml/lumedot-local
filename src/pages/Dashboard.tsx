import React from 'react';
import { Navbar } from '../components/Navbar';
import { PerformanceHeader } from '../components/PerformanceHeader';
import { DispatchesTable } from '../components/DispatchesTable';
import { useDashboardData } from '../store/useDashboardData';

export const Dashboard: React.FC = () => {
  const {
    selectedDate,
    applyDate,
    dispatches,
    isLoadingLogs,
    errorMessage,
    clearError,
    updateDispatchStatus,
  } = useDashboardData();

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Content Area - Full Responsive Width */}
      <main className="w-full flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
        {/* Daily Store Performance Hero Card */}
        <PerformanceHeader
          selectedDate={selectedDate}
          onDateApply={applyDate}
          isLoading={isLoadingLogs}
        />

        {/* Error Banner (e.g., 422 / 503) */}
        {errorMessage && (
          <div
            role="alert"
            className="w-full bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={clearError}
              aria-label="Dismiss error"
              className="text-rose-500 hover:text-rose-700 font-semibold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Dispatches & Newsletter Reviews Table - Updates without page refresh */}
        <DispatchesTable
          items={dispatches}
          isLoading={isLoadingLogs}
          onStatusChange={updateDispatchStatus}
        />
      </main>
    </div>
  );
};

export default Dashboard;
