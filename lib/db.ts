import { TimesheetEntry, TimesheetStatus } from "@/types/timesheet";
import { format, startOfWeek, endOfWeek, subWeeks } from "date-fns";

const generateId = () => Math.random().toString(36).substring(2, 10);

const getWeekDates = (weeksAgo: number) => {
  const date = subWeeks(new Date(), weeksAgo);
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return {
    startDate: format(start, "yyyy-MM-dd"),
    endDate: format(end, "yyyy-MM-dd"),
  };
};

const getWeekNumber = (weeksAgo: number): number => {
  const date = subWeeks(new Date(), weeksAgo);
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const diff = date.getTime() - startOfYear.getTime();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  return Math.ceil(diff / oneWeek);
};

const STATUSES: TimesheetStatus[] = ["approved", "pending", "approved", "draft", "rejected", "pending"];
const PROJECTS = ["Mobile App Redesign", "Client Portal", "Internal Dashboard", "API Integration", "Design System", "QA Automation"];

export const mockTimesheets: TimesheetEntry[] = Array.from({ length: 10 }, (_, i) => {
  const { startDate, endDate } = getWeekDates(i);
  return {
    id: generateId(),
    weekNumber: getWeekNumber(i),
    startDate,
    endDate,
    status: STATUSES[i % STATUSES.length],
    totalHours: 30 + Math.floor(Math.random() * 15),
    projectName: PROJECTS[i % PROJECTS.length],
    description: `Work completed for week ${getWeekNumber(i)} including development, review, and deployment tasks.`,
    createdAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - i * 5 * 24 * 60 * 60 * 1000).toISOString(),
  };
});

// In-memory store (resets on server restart — acceptable for assessment)
let timesheets: TimesheetEntry[] = [...mockTimesheets];

export const db = {
  getAll: () => [...timesheets].sort((a, b) => b.weekNumber - a.weekNumber),

  getById: (id: string) => timesheets.find((t) => t.id === id),

  create: (data: Omit<TimesheetEntry, "id" | "createdAt" | "updatedAt" | "status">): TimesheetEntry => {
    const entry: TimesheetEntry = {
      ...data,
      id: generateId(),
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    timesheets = [entry, ...timesheets];
    return entry;
  },

  update: (id: string, data: Partial<Omit<TimesheetEntry, "id" | "createdAt">>): TimesheetEntry | null => {
    const index = timesheets.findIndex((t) => t.id === id);
    if (index === -1) return null;
    const updated = { ...timesheets[index], ...data, updatedAt: new Date().toISOString() };
    timesheets[index] = updated;
    return updated;
  },

  delete: (id: string): boolean => {
    const before = timesheets.length;
    timesheets = timesheets.filter((t) => t.id !== id);
    return timesheets.length < before;
  },
};
