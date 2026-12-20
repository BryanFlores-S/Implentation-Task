import {
  ApiResponse,
  AppointmentDTO,
  AppointmentStatus,
  DashboardSummaryDTO,
  ServiceDTO,
  UserDTO,
  AiSlotSuggestionRequest,
  AiSlotSuggestionResponse,
} from '@/types/api';

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

let mockUsers: UserDTO[] = [
  {
    id: 'usr_01',
    fullName: 'Bryan Flores',
    email: 'bryan@uce.edu.ec',
    role: 'CLIENT',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'usr_02',
    fullName: 'Mateo Staff',
    email: 'mateo@uce.edu.ec',
    role: 'STAFF',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
];

let currentUser: UserDTO | null = mockUsers[0];

const mockServices: ServiceDTO[] = [
  {
    id: 'srv_01',
    name: 'Academic Advising Session',
    description: '30-min mentoring for 7th semester syllabus and project guidance',
    durationMinutes: 30,
    price: 0.0,
    isActive: true,
  },
  {
    id: 'srv_02',
    name: 'Technical Architecture Review',
    description: '45-min deep dive into full-stack system design and API contracts',
    durationMinutes: 45,
    price: 25.0,
    isActive: true,
  },
  {
    id: 'srv_03',
    name: 'Lab Equipment Reservation',
    description: '60-min access to dedicated testing workstation',
    durationMinutes: 60,
    price: 15.0,
    isActive: true,
  },
];

let mockAppointments: AppointmentDTO[] = [
  {
    id: 'apt_01',
    clientId: 'usr_01',
    serviceId: 'srv_01',
    staffId: 'usr_02',
    scheduledAt: '2026-12-05T15:00:00.000Z',
    status: 'CONFIRMED',
    notes: 'Review 7th semester syllabus.',
    createdAt: '2026-12-01T10:05:00.000Z',
    service: { id: 'srv_01', name: 'Academic Advising Session', durationMinutes: 30 },
    client: { id: 'usr_01', fullName: 'Bryan Flores', email: 'bryan@uce.edu.ec' },
  },
  {
    id: 'apt_02',
    clientId: 'usr_01',
    serviceId: 'srv_02',
    staffId: 'usr_02',
    scheduledAt: '2026-12-07T14:00:00.000Z',
    status: 'PENDING',
    notes: 'Validate Prisma 8 and GraphQL integration.',
    createdAt: '2026-12-02T08:15:00.000Z',
    service: { id: 'srv_02', name: 'Technical Architecture Review', durationMinutes: 45 },
    client: { id: 'usr_01', fullName: 'Bryan Flores', email: 'bryan@uce.edu.ec' },
  },
];

export const mockAdapter = {
  async login(email: string): Promise<ApiResponse<UserDTO>> {
    await delay();
    const found = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      return {
        success: false,
        data: null,
        error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' },
      };
    }
    currentUser = found;
    return { success: true, data: found, error: null };
  },

  async register(payload: {
    fullName: string;
    email: string;
    role?: 'CLIENT' | 'STAFF';
  }): Promise<ApiResponse<UserDTO>> {
    await delay();
    const newUser: UserDTO = {
      id: `usr_${Date.now()}`,
      fullName: payload.fullName,
      email: payload.email,
      role: payload.role || 'CLIENT',
      createdAt: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    currentUser = newUser;
    return { success: true, data: newUser, error: null };
  },

  async logout(): Promise<ApiResponse<null>> {
    await delay(150);
    currentUser = null;
    return { success: true, data: null, error: null };
  },

  async getMe(): Promise<ApiResponse<UserDTO>> {
    await delay(150);
    if (!currentUser) {
      return {
        success: false,
        data: null,
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      };
    }
    return { success: true, data: currentUser, error: null };
  },

  async getServices(search = ''): Promise<ApiResponse<ServiceDTO[]>> {
    await delay();
    const filtered = mockServices.filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase())
    );
    return {
      success: true,
      data: filtered,
      error: null,
      meta: { page: 1, limit: 20, total: filtered.length },
    };
  },

  async createService(payload: {
    name: string;
    description: string;
    durationMinutes: number;
    price: number;
    isActive?: boolean;
  }): Promise<ApiResponse<ServiceDTO>> {
    await delay();
    const created: ServiceDTO = {
      id: `srv_${Date.now()}`,
      name: payload.name,
      description: payload.description,
      durationMinutes: payload.durationMinutes,
      price: payload.price,
      isActive: payload.isActive ?? true,
    };
    mockServices.push(created);
    return { success: true, data: created, error: null };
  },

  async updateService(
    id: string,
    payload: Partial<ServiceDTO>
  ): Promise<ApiResponse<ServiceDTO>> {
    await delay();
    const idx = mockServices.findIndex((s) => s.id === id);
    if (idx === -1) {
      return { success: false, data: null, error: { code: 'NOT_FOUND', message: 'Service not found' } };
    }
    mockServices[idx] = { ...mockServices[idx], ...payload };
    return { success: true, data: mockServices[idx], error: null };
  },

  async deleteService(id: string): Promise<ApiResponse<{ id: string; deleted: boolean }>> {
    await delay();
    const idx = mockServices.findIndex((s) => s.id === id);
    if (idx !== -1) mockServices.splice(idx, 1);
    return { success: true, data: { id, deleted: true }, error: null };
  },

  async getUsers(params: { search?: string; role?: string; page?: number; limit?: number } = {}): Promise<ApiResponse<UserDTO[]>> {
    await delay();
    let list = [...mockUsers];
    if (params.role && params.role !== 'ALL') {
      list = list.filter((u) => u.role === params.role);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    return { success: true, data: list, error: null, meta: { page: 1, limit: 20, total: list.length } };
  },

  async updateUser(
    id: string,
    payload: { fullName?: string; role?: 'CLIENT' | 'STAFF' }
  ): Promise<ApiResponse<UserDTO>> {
    await delay();
    const idx = mockUsers.findIndex((u) => u.id === id);
    if (idx === -1) {
      return { success: false, data: null, error: { code: 'NOT_FOUND', message: 'User not found' } };
    }
    mockUsers[idx] = { ...mockUsers[idx], ...payload };
    return { success: true, data: mockUsers[idx], error: null };
  },

  async getAppointments(params: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<AppointmentDTO[]>> {
    await delay();
    const page = params.page || 1;
    const limit = params.limit || 10;

    let list = [...mockAppointments];
    if (params.status && params.status !== 'ALL') {
      list = list.filter((a) => a.status === params.status);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (a) =>
          a.service?.name.toLowerCase().includes(q) ||
          a.client?.fullName.toLowerCase().includes(q) ||
          a.notes?.toLowerCase().includes(q)
      );
    }

    const total = list.length;
    const start = (page - 1) * limit;
    const paginated = list.slice(start, start + limit);

    return {
      success: true,
      data: paginated,
      error: null,
      meta: { page, limit, total },
    };
  },

  async createAppointment(payload: {
    serviceId: string;
    scheduledAt: string;
    notes?: string;
  }): Promise<ApiResponse<AppointmentDTO>> {
    await delay();
    const service = mockServices.find((s) => s.id === payload.serviceId) || mockServices[0];
    const user = currentUser || mockUsers[0];
    const created: AppointmentDTO = {
      id: `apt_${Date.now()}`,
      clientId: user.id,
      serviceId: service.id,
      staffId: 'usr_02',
      scheduledAt: payload.scheduledAt,
      status: 'PENDING',
      notes: payload.notes,
      createdAt: new Date().toISOString(),
      service: { id: service.id, name: service.name, durationMinutes: service.durationMinutes },
      client: { id: user.id, fullName: user.fullName, email: user.email },
    };
    mockAppointments = [created, ...mockAppointments];
    return { success: true, data: created, error: null };
  },

  async updateAppointment(
    id: string,
    payload: { status?: AppointmentStatus; scheduledAt?: string; notes?: string }
  ): Promise<ApiResponse<AppointmentDTO>> {
    await delay();
    const index = mockAppointments.findIndex((a) => a.id === id);
    if (index === -1) {
      return {
        success: false,
        data: null,
        error: { code: 'NOT_FOUND', message: 'Appointment not found' },
      };
    }
    mockAppointments[index] = { ...mockAppointments[index], ...payload };
    return { success: true, data: mockAppointments[index], error: null };
  },

  async deleteAppointment(id: string): Promise<ApiResponse<{ id: string }>> {
    await delay();
    mockAppointments = mockAppointments.filter((a) => a.id !== id);
    return { success: true, data: { id }, error: null };
  },

  async getDashboardSummary(): Promise<ApiResponse<DashboardSummaryDTO>> {
    await delay();
    return {
      success: true,
      data: {
        totalAppointments: mockAppointments.length,
        pendingCount: mockAppointments.filter((a) => a.status === 'PENDING').length,
        confirmedCount: mockAppointments.filter((a) => a.status === 'CONFIRMED').length,
        completedCount: mockAppointments.filter((a) => a.status === 'COMPLETED').length,
        cancelledCount: mockAppointments.filter((a) => a.status === 'CANCELLED').length,
        activeServicesCount: mockServices.filter((s) => s.isActive).length,
      },
      error: null,
    };
  },

  async suggestSlot(payload: AiSlotSuggestionRequest): Promise<ApiResponse<AiSlotSuggestionResponse>> {
    await delay(500);
    const hourMap = { MORNING: '09:00:00.000Z', AFTERNOON: '14:30:00.000Z', EVENING: '18:00:00.000Z' };
    const chosenTime = hourMap[payload.preferredTimeOfDay] || '09:00:00.000Z';
    return {
      success: true,
      data: {
        suggestions: [
          {
            scheduledAt: `2026-12-08T${chosenTime}`,
            confidence: 0.92,
            reason: `Matches ${payload.preferredTimeOfDay.toLowerCase()} preference with an open specialist slot.`,
          },
          {
            scheduledAt: `2026-12-10T${chosenTime}`,
            confidence: 0.85,
            reason: 'Alternative low-traffic window available for this service.',
          },
        ],
        disclaimer: 'AI-generated suggestion based on open slots; final booking requires user confirmation.',
      },
      error: null,
    };
  },
};