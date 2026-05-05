"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { TimesheetEntry, CreateTimesheetPayload } from "@/types/timesheet";
import { format } from "date-fns";

interface TimesheetModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  entry?: TimesheetEntry | null;
}

type FormData = {
  weekNumber: string;
  startDate: string;
  endDate: string;
  totalHours: string;
  projectName: string;
  description: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const emptyForm: FormData = {
  weekNumber: "",
  startDate: "",
  endDate: "",
  totalHours: "",
  projectName: "",
  description: "",
};

export default function TimesheetModal({ open, onClose, onSuccess, entry }: TimesheetModalProps) {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (open) {
      if (entry) {
        setForm({
          weekNumber: String(entry.weekNumber),
          startDate: entry.startDate,
          endDate: entry.endDate,
          totalHours: String(entry.totalHours),
          projectName: entry.projectName,
          description: entry.description,
        });
      } else {
        setForm(emptyForm);
      }
      setErrors({});
      setApiError("");
    }
  }, [open, entry]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    const wn = Number(form.weekNumber);
    if (!form.weekNumber) newErrors.weekNumber = "Week number is required";
    else if (isNaN(wn) || wn < 1 || wn > 52) newErrors.weekNumber = "Must be between 1 and 52";

    if (!form.startDate) newErrors.startDate = "Start date is required";
    if (!form.endDate) newErrors.endDate = "End date is required";
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      newErrors.endDate = "End date must be after start date";
    }

    const hours = Number(form.totalHours);
    if (!form.totalHours) newErrors.totalHours = "Total hours is required";
    else if (isNaN(hours) || hours < 1 || hours > 80) newErrors.totalHours = "Must be between 1 and 80";

    if (!form.projectName.trim()) newErrors.projectName = "Project name is required";
    if (!form.description.trim()) newErrors.description = "Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError("");

    const payload: CreateTimesheetPayload = {
      weekNumber: Number(form.weekNumber),
      startDate: form.startDate,
      endDate: form.endDate,
      totalHours: Number(form.totalHours),
      projectName: form.projectName.trim(),
      description: form.description.trim(),
    };

    try {
      const url = entry ? `/api/timesheets/${entry.id}` : "/api/timesheets";
      const method = entry ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setApiError(data.message || "Something went wrong");
      } else {
        onSuccess();
        onClose();
      }
    } catch {
      setApiError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-[#2E3A59]">
              {entry ? "Edit Timesheet" : "New Timesheet Entry"}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {entry ? "Update the timesheet details below" : "Fill in the details to create a new entry"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors text-gray-400"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5 space-y-4">
            {/* Week + Hours */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2E3A59] mb-1.5">
                  Week Number <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={form.weekNumber}
                  onChange={handleChange("weekNumber")}
                  placeholder="e.g. 15"
                  className={inputClass(!!errors.weekNumber)}
                />
                {errors.weekNumber && <p className="mt-1 text-xs text-red-500">{errors.weekNumber}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3A59] mb-1.5">
                  Total Hours <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={form.totalHours}
                  onChange={handleChange("totalHours")}
                  placeholder="e.g. 40"
                  className={inputClass(!!errors.totalHours)}
                />
                {errors.totalHours && <p className="mt-1 text-xs text-red-500">{errors.totalHours}</p>}
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2E3A59] mb-1.5">
                  Start Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={handleChange("startDate")}
                  className={inputClass(!!errors.startDate)}
                />
                {errors.startDate && <p className="mt-1 text-xs text-red-500">{errors.startDate}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3A59] mb-1.5">
                  End Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={handleChange("endDate")}
                  className={inputClass(!!errors.endDate)}
                />
                {errors.endDate && <p className="mt-1 text-xs text-red-500">{errors.endDate}</p>}
              </div>
            </div>

            {/* Project */}
            <div>
              <label className="block text-xs font-medium text-[#2E3A59] mb-1.5">
                Project Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.projectName}
                onChange={handleChange("projectName")}
                placeholder="e.g. Mobile App Redesign"
                className={inputClass(!!errors.projectName)}
              />
              {errors.projectName && <p className="mt-1 text-xs text-red-500">{errors.projectName}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium text-[#2E3A59] mb-1.5">
                Description <span className="text-red-400">*</span>
              </label>
              <textarea
                value={form.description}
                onChange={handleChange("description")}
                placeholder="Describe the work completed this week..."
                rows={3}
                className={`${inputClass(!!errors.description)} resize-none`}
              />
              {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
            </div>

            {apiError && (
              <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-xs text-red-600">{apiError}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-[#2E3A59] hover:bg-gray-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[#2E3A59] text-white text-sm font-medium rounded-xl hover:bg-[#253049] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? "Saving..." : entry ? "Save Changes" : "Create Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#2E3A59] placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
    hasError
      ? "border-red-300 focus:ring-red-100 focus:border-red-400"
      : "border-gray-200 focus:ring-[#2E3A59]/10 focus:border-[#2E3A59]"
  }`;
}
