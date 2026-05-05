"use client";

import { TimesheetEntry } from "@/types/timesheet";
import { format } from "date-fns";
import StatusBadge from "./StatusBadge";
import { Pencil, Trash2, FileText } from "lucide-react";

interface TimesheetTableProps {
  entries: TimesheetEntry[];
  onEdit: (entry: TimesheetEntry) => void;
  onDelete: (entry: TimesheetEntry) => void;
  loading: boolean;
}

export default function TimesheetTable({ entries, onEdit, onDelete, loading }: TimesheetTableProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-6 py-4 animate-pulse flex items-center gap-4">
              <div className="w-16 h-4 bg-gray-100 rounded" />
              <div className="w-32 h-4 bg-gray-100 rounded" />
              <div className="w-24 h-6 bg-gray-100 rounded-full" />
              <div className="ml-auto w-20 h-4 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 flex flex-col items-center justify-center py-20">
        <div className="w-14 h-14 bg-[#F5F6FA] rounded-2xl flex items-center justify-center mb-4">
          <FileText size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-medium text-[#2E3A59]">No timesheet entries yet</p>
        <p className="text-xs text-gray-400 mt-1">Create your first entry to get started</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-6 py-4">
                Week #
              </th>
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-6 py-4">
                Date Range
              </th>
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-6 py-4">
                Project
              </th>
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-6 py-4">
                Hours
              </th>
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-6 py-4">
                Status
              </th>
              <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wide px-6 py-4">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-6 py-4">
                  <span className="inline-flex items-center justify-center w-9 h-9 bg-[#F5F6FA] rounded-lg text-sm font-semibold text-[#2E3A59]">
                    {entry.weekNumber}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-[#2E3A59]">
                      {format(new Date(entry.startDate), "MMM d")} – {format(new Date(entry.endDate), "MMM d, yyyy")}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Added {format(new Date(entry.createdAt), "MMM d, yyyy")}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-[#2E3A59] font-medium truncate max-w-[180px]">{entry.projectName}</p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[180px]">{entry.description}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-semibold text-[#2E3A59]">{entry.totalHours}h</p>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={entry.status} />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(entry)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#2E3A59]/10 text-gray-400 hover:text-[#2E3A59] transition-colors"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => onDelete(entry)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-gray-50">
        {entries.map((entry) => (
          <div key={entry.id} className="px-4 py-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 bg-[#F5F6FA] rounded-lg text-sm font-semibold text-[#2E3A59] flex-shrink-0">
                  {entry.weekNumber}
                </span>
                <div>
                  <p className="text-sm font-medium text-[#2E3A59]">{entry.projectName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {format(new Date(entry.startDate), "MMM d")} – {format(new Date(entry.endDate), "MMM d")}
                  </p>
                </div>
              </div>
              <StatusBadge status={entry.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{entry.totalHours}h total</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onEdit(entry)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#2E3A59]/10 text-gray-400 hover:text-[#2E3A59] transition-colors"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => onDelete(entry)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
