export type TimesheetStatus = "pending" | "approved" | "rejected" | "draft";

export interface TimesheetEntry {
  id: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  status: TimesheetStatus;
  totalHours: number;
  projectName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTimesheetPayload {
  weekNumber: number;
  startDate: string;
  endDate: string;
  totalHours: number;
  projectName: string;
  description: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}
