import axios from 'axios';
import { mockAdapter } from './mockAdapter';
import {
  AiSlotSuggestionRequest,
  AiSlotSuggestionResponse,
  ApiResponse,
  AppointmentDTO,
  AppointmentStatus,
  DashboardSummaryDTO,
  ServiceDTO,
  UserDTO,
} from '@/types/api';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
  withCredentials: true, // Required for HttpOnly JWT cookies
  headers: { 'Content-Type': 'application/json' },
});

export const apiClient = {
  // Auth
  async login(credentials: { email: string; password: string }): Promise<ApiResponse<UserDTO>> {
    if (USE_MOCK) return mockAdapter.login(credentials.email);
    const { data } = await http.post('/auth/login', credentials);
    return data;
  },

  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    role?: 'CLIENT' | 'STAFF';
  }): Promise<ApiResponse<UserDTO>> {
    if (USE_MOCK) return mockAdapter.register(payload);
    const { data } = await http.post('/auth/register', payload);
    return data;
  },

  async logout(): Promise<ApiResponse<null>> {
    if (USE_MOCK) return mockAdapter.logout();
    const { data } = await http.post('/auth/logout');
    return data;
  },

  async getMe(): Promise<ApiResponse<UserDTO>> {
    if (USE_MOCK) return mockAdapter.getMe();
    const { data } = await http.get('/auth/me');
    return data;
  },

  // Services
  async getServices(search = '', page = 1, limit = 50): Promise<ApiResponse<ServiceDTO[]>> {
    if (USE_MOCK) return mockAdapter.getServices(search);
    const { data } = await http.get('/services', { params: { search, page, limit } });
    return data;
  },

  async createService(payload: {
    name: string;
    description: string;
    durationMinutes: number;
    price: number;
    isActive?: boolean;
  }): Promise<ApiResponse<ServiceDTO>> {
    if (USE_MOCK) return mockAdapter.createService(payload);
    const { data } = await http.post('/services', payload);
    return data;
  },

  async updateService(
    id: string,
    payload: Partial<{
      name: string;
      description: string;
      durationMinutes: number;
      price: number;
      isActive: boolean;
    }>
  ): Promise<ApiResponse<ServiceDTO>> {
    if (USE_MOCK) return mockAdapter.updateService(id, payload);
    const { data } = await http.patch(`/services/${id}`, payload);
    return data;
  },

  async deleteService(id: string): Promise<ApiResponse<{ id: string; deleted?: boolean; deactivated?: boolean }>> {
    if (USE_MOCK) return mockAdapter.deleteService(id);
    const { data } = await http.delete(`/services/${id}`);
    return data;
  },

  // Users
  async getUsers(params: { search?: string; role?: string; page?: number; limit?: number } = {}): Promise<ApiResponse<UserDTO[]>> {
    if (USE_MOCK) return mockAdapter.getUsers(params);
    const { data } = await http.get('/users', { params });
    return data;
  },

  async updateUser(
    id: string,
    payload: { fullName?: string; role?: 'CLIENT' | 'STAFF' }
  ): Promise<ApiResponse<UserDTO>> {
    if (USE_MOCK) return mockAdapter.updateUser(id, payload);
    const { data } = await http.patch(`/users/${id}`, payload);
    return data;
  },

  // Appointments
  async getAppointments(params: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<AppointmentDTO[]>> {
    if (USE_MOCK) return mockAdapter.getAppointments(params);
    const { data } = await http.get('/appointments', { params });
    return data;
  },

  async createAppointment(payload: {
    serviceId: string;
    scheduledAt: string;
    notes?: string;
  }): Promise<ApiResponse<AppointmentDTO>> {
    if (USE_MOCK) return mockAdapter.createAppointment(payload);
    const { data } = await http.post('/appointments', payload);
    return data;
  },

  async updateAppointment(
    id: string,
    payload: { status?: AppointmentStatus; scheduledAt?: string; notes?: string }
  ): Promise<ApiResponse<AppointmentDTO>> {
    if (USE_MOCK) return mockAdapter.updateAppointment(id, payload);
    const { data } = await http.patch(`/appointments/${id}`, payload);
    return data;
  },

  async deleteAppointment(id: string): Promise<ApiResponse<{ id: string }>> {
    if (USE_MOCK) return mockAdapter.deleteAppointment(id);
    const { data } = await http.delete(`/appointments/${id}`);
    return data;
  },

  // Dashboard & AI
  async getDashboardSummary(): Promise<ApiResponse<DashboardSummaryDTO>> {
    if (USE_MOCK) return mockAdapter.getDashboardSummary();
    const { data } = await http.get('/dashboard/summary');
    return data;
  },

  async suggestSlot(payload: AiSlotSuggestionRequest): Promise<ApiResponse<AiSlotSuggestionResponse>> {
    if (USE_MOCK) return mockAdapter.suggestSlot(payload);
    const { data } = await http.post('/ai/suggest-slot', payload);
    return data;
  },
};