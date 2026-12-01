import { useState, useEffect, useCallback } from 'react';
import type { DispatchItem } from '../types/dashboard';
import { fetchDispatches } from '../api/dashboardService';

const getTodayUtcDate = () => new Date().toISOString().split('T')[0];

const isValidCalendarDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const getInitialDate = (): string => {
  const param = new URLSearchParams(window.location.search).get('date');
  if (param && isValidCalendarDate(param)) {
    return param;
  }
  return getTodayUtcDate();
};

const mergeDispatches = (
  prev: DispatchItem[],
  latest: DispatchItem[]
): DispatchItem[] => {
  const localDecisions = new Map(prev.map((p) => [p.id, p.status]));
  return latest.map((item) => {
    const userStatus = localDecisions.get(item.id);
    if (userStatus && userStatus !== 'Pending Review') {
      return { ...item, status: userStatus };
    }
    return item;
  });
};

export const useDashboardData = () => {
  const [selectedDate, setSelectedDate] = useState<string>(getInitialDate);
  const [dispatches, setDispatches] = useState<DispatchItem[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const syncData = useCallback(
    async (dateOverride?: string) => {
      if (!import.meta.env.VITE_API_BASE_URL) return;

      const targetDate = dateOverride ?? selectedDate;
      setIsLoadingLogs(true);
      try {
        const latestDispatches = await fetchDispatches(targetDate);
        setDispatches((prev) => mergeDispatches(prev, latestDispatches));
        setErrorMessage(null);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to load report logs.'
        );
      } finally {
        setIsLoadingLogs(false);
      }
    },
    [selectedDate]
  );

  // Fetch once on every page load / refresh using the persisted URL date (or today)
  useEffect(() => {
    if (!import.meta.env.VITE_API_BASE_URL) return;

    let cancelled = false;

    const loadInitial = async () => {
      setIsLoadingLogs(true);
      try {
        const latestDispatches = await fetchDispatches(getInitialDate());
        if (!cancelled) {
          setDispatches((prev) => mergeDispatches(prev, latestDispatches));
          setErrorMessage(null);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Failed to load report logs.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLogs(false);
        }
      }
    };

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  // Apply chosen YYYY-MM-DD date, persist in URL, and trigger GET /api/v1/reports/logs
  const applyDate = useCallback(
    (date: string) => {
      if (!isValidCalendarDate(date)) return;

      const url = new URL(window.location.href);
      url.searchParams.set('date', date);
      window.history.replaceState(null, '', url.toString());

      setSelectedDate(date);
      void syncData(date);
    },
    [syncData]
  );

  // Update dispatch status without page reload
  const updateDispatchStatus = useCallback(
    (id: string, newStatus: DispatchItem['status']) => {
      setDispatches((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    },
    []
  );

  return {
    selectedDate,
    applyDate,
    dispatches,
    isLoadingLogs,
    errorMessage,
    clearError,
    syncData,
    updateDispatchStatus,
  };
};
