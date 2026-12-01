import axios from 'axios';
import { api } from './axiosConfig';
import type {
  DispatchItem,
  ApiReportLogItem,
  ApiReportLogsResponse,
} from '../types/dashboard';

const formatGeneratedTime = (generatedAt?: string): string => {
  if (!generatedAt) return 'Generated';
  const d = new Date(generatedAt);
  if (Number.isNaN(d.getTime())) return 'Generated';
  return (
    d.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }) + ' UTC'
  );
};

export const mapReportToDispatchItem = (
  item: ApiReportLogItem
): DispatchItem => {
  return {
    id: item.id,
    title: item.name || 'Untitled Report',
    author: formatGeneratedTime(item.generated_at),
    price: item.run_id ? `Run: ${item.run_id.slice(-6)}` : '',
    recipientEmail: item.email ?? '',
    performanceReport: 'report.html',
    newsletterDraft: 'newsletter.html',
    status: 'Pending Review',
    reportUrl: item.report_html || undefined,
    newsletterUrl: item.newsletter_html || undefined,
  };
};

const extractApiErrorMessage = (
  error: unknown,
  statusMessages: Record<number, string>,
  fallbackMessage: string
): string => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status && statusMessages[status]) {
      return statusMessages[status];
    }
    const detail = (error.response?.data as { detail?: unknown } | undefined)
      ?.detail;
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallbackMessage;
};

export const fetchReportLogs = async (
  date?: string
): Promise<DispatchItem[]> => {
  if (!import.meta.env.VITE_API_BASE_URL) {
    return [];
  }

  const targetDate = date ?? new Date().toISOString().split('T')[0];

  try {
    const response = await api.get<ApiReportLogsResponse>(
      '/api/v1/reports/logs',
      {
        params: { date: targetDate },
      }
    );

    if (!response.data || !Array.isArray(response.data.items)) {
      throw new Error('Invalid report logs response');
    }

    return response.data.items.map(mapReportToDispatchItem);
  } catch (error) {
    throw new Error(
      extractApiErrorMessage(
        error,
        {
          422: 'Missing or invalid calendar date (expected YYYY-MM-DD).',
          503: 'Report storage is currently switched off on the server.',
        },
        'Failed to load report logs from backend.'
      )
    );
  }
};

export const fetchDispatches = async (date?: string): Promise<DispatchItem[]> => {
  return fetchReportLogs(date);
};
