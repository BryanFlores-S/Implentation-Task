export type UserRole = 'CLIENT' | 'STAFF';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiErrorDetail {
  field: string;
  issue: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: ApiErrorDetail[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
  meta?: PaginationMeta;
}

export interface UserDTO {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface ServiceDTO {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

export interface AppointmentDTO {
  id: string;
  clientId: string;
  serviceId: string;
  staffId?: string;
  scheduledAt: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  service?: Pick<ServiceDTO, 'id' | 'name' | 'durationMinutes'>;
  client?: Pick<UserDTO, 'id' | 'fullName' | 'email'>;
}

export interface DashboardSummaryDTO {
  totalAppointments: number;
  pendingCount: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  activeServicesCount: number;
}

export interface WsNotificationEvent {
  event: 'APPOINTMENT_STATUS_UPDATED';
  payload: {
    appointmentId: string;
    userId: string;
    status: AppointmentStatus;
    message: string;
    timestamp: string;
  };
}

export interface AiSlotSuggestionRequest {
  serviceId: string;
  preferredTimeOfDay: 'MORNING' | 'AFTERNOON' | 'EVENING';
  userNotes?: string;
}

export interface AiSlotSuggestionItem {
  scheduledAt: string;
  confidence: number;
  reason: string;
}

export interface AiSlotSuggestionResponse {
  suggestions: AiSlotSuggestionItem[];
  disclaimer: string;
}