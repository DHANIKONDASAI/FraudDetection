import api from './api';

export interface ScanResponse {
  id: number;
  type: string;
  content: string;
  title: string | null;
  riskScore: number;
  threatLevel: string;
  explanation: string | null;
  createdAt: string;
}

export interface JobScanResponse {
  title: string;
  riskScore: number;
  threatLevel: string;
  reasons: string[];
  verdict: string;
  timestamp: number;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export const scanService = {
  async scanUrl(url: string): Promise<ScanResponse> {
    const response = await api.post<ScanResponse>('/scans/url', { url });
    return response.data;
  },

  async scanMessage(content: string, type: 'SMS' | 'WHATSAPP' | 'EMAIL'): Promise<ScanResponse> {
    const response = await api.post<ScanResponse>('/scans/message', { content, type });
    return response.data;
  },

  async scanJobOffer(payload: {
    title: string;
    description: string;
    contactEmail: string;
    salaryInfo: string;
  }): Promise<JobScanResponse> {
    const response = await api.post<JobScanResponse>('/scans/job-offer', payload);
    return response.data;
  },

  async getUserHistory(page = 0, size = 10): Promise<PageResponse<ScanResponse>> {
    const response = await api.get<PageResponse<ScanResponse>>('/scans/history', {
      params: { page, size }
    });
    return response.data;
  },

  async searchReports(query?: string, threatLevel?: string, page = 0, size = 10): Promise<PageResponse<ScanResponse>> {
    const response = await api.get<PageResponse<ScanResponse>>('/scans/reports', {
      params: { query, threatLevel, page, size }
    });
    return response.data;
  },

  async getReportById(id: number): Promise<ScanResponse> {
    const response = await api.get<ScanResponse>(`/scans/reports/${id}`);
    return response.data;
  }
};
