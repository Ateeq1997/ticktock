import { TimesheetStatus } from "@/types/timesheet";

const statusConfig: Record<TimesheetStatus, { label: string; className: string }> = {
  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-100",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-100",
  },
  draft: {
    label: "Draft",
    className: "bg-gray-100 text-gray-600 border-gray-200",
  },
};

interface StatusBadgeProps {
  status: TimesheetStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "approved"
            ? "bg-emerald-500"
            : status === "pending"
            ? "bg-amber-500"
            : status === "rejected"
            ? "bg-red-500"
            : "bg-gray-400"
        }`}
      />
      {config.label}
    </span>
  );
}
