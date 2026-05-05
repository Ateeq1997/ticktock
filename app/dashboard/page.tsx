"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw, Search, Filter } from "lucide-react";
import { TimesheetEntry, TimesheetStatus } from "@/types/timesheet";
import TimesheetTable from "@/components/TimesheetTable";
import TimesheetModal from "@/components/TimesheetModal";
import DeleteModal from "@/components/DeleteModal";
import StatsCard from "@/components/StatsCard";
import { useSession } from "next-auth/react";

const STATUS_OPTIONS: { value: TimesheetStatus | "all"; label: string }[] = [
  { value: "all", label: "All Status" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const [entries, setEntries] = useState<TimesheetEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modals
  const [addOpen, setAddOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<TimesheetEntry | null>(null);
  const [deleteEntry, setDeleteEntry] = useState<TimesheetEntry | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TimesheetStatus | "all">("all");

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/timesheets");
      const data = await res.json();
      if (data.success) {
        setEntries(data.data);
      } else {
        setError(data.message || "Failed to load timesheets");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleDelete = async () => {
    if (!deleteEntry) return;
    const res = await fetch(`/api/timesheets/${deleteEntry.id}`, { method: "DELETE" });
    if (res.ok) {
      setEntries((prev) => prev.filter((e) => e.id !== deleteEntry.id));
      setDeleteEntry(null);
    }
  };

  // Filtered entries
  const filtered = entries.filter((e) => {
    const matchesSearch =
      !search ||
      e.projectName.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      String(e.weekNumber).includes(search);
    const matchesStatus = statusFilter === "all" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Stats
  const stats = {
    total: entries.length,
    totalHours: entries.reduce((sum, e) => sum + e.totalHours, 0),
    approved: entries.filter((e) => e.status === "approved").length,
    pending: entries.filter((e) => e.status === "pending").length,
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#2E3A59]">
          {greeting()}, {session?.user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Here&apos;s a summary of your timesheets
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Entries" value={stats.total} sub="All time" />
        <StatsCard label="Total Hours" value={`${stats.totalHours}h`} sub="Logged" />
        <StatsCard label="Approved" value={stats.approved} sub="Entries" color="green" />
        <StatsCard label="Pending" value={stats.pending} sub="Awaiting review" color="amber" />
      </div>

      {/* Table section */}
      <div className="bg-white rounded-2xl border border-gray-100">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-[#2E3A59]">Timesheet Entries</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {filtered.length} {filtered.length === 1 ? "entry" : "entries"}{statusFilter !== "all" ? ` · ${statusFilter}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E3A59]/10 focus:border-[#2E3A59] text-[#2E3A59] placeholder-gray-400 transition-all"
              />
            </div>

            {/* Status filter */}
            <div className="relative">
              <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TimesheetStatus | "all")}
                className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E3A59]/10 focus:border-[#2E3A59] text-[#2E3A59] bg-white transition-all appearance-none cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Refresh */}
            <button
              onClick={fetchEntries}
              disabled={loading}
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-400 hover:text-[#2E3A59] transition-colors disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>

            {/* Add new */}
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#2E3A59] text-white text-sm font-medium rounded-xl hover:bg-[#253049] transition-colors whitespace-nowrap"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">New Entry</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="mx-6 mt-4 px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-xs text-red-600">{error}</p>
          </div>
        )}

        {/* Table */}
        <TimesheetTable
          entries={filtered}
          onEdit={(entry) => setEditEntry(entry)}
          onDelete={(entry) => setDeleteEntry(entry)}
          loading={loading}
        />

        {/* Footer */}
        {!loading && filtered.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100">
            <p className="text-xs text-gray-400">
              Showing {filtered.length} of {entries.length} entries
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      <TimesheetModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSuccess={fetchEntries}
      />
      <TimesheetModal
        open={!!editEntry}
        onClose={() => setEditEntry(null)}
        onSuccess={fetchEntries}
        entry={editEntry}
      />
      <DeleteModal
        open={!!deleteEntry}
        onClose={() => setDeleteEntry(null)}
        onConfirm={handleDelete}
        entryLabel={deleteEntry ? `Week ${deleteEntry.weekNumber} – ${deleteEntry.projectName}` : ""}
      />
    </>
  );
}
