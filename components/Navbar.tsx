"use client";

import { signOut, useSession } from "next-auth/react";
import { LogOut, Clock, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U";

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#2E3A59] rounded-lg flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 28 28" fill="none">
                <rect x="4" y="4" width="8" height="8" rx="1.5" fill="white" />
                <rect x="16" y="4" width="8" height="8" rx="1.5" fill="white" opacity="0.6" />
                <rect x="4" y="16" width="8" height="8" rx="1.5" fill="white" opacity="0.6" />
                <rect x="16" y="16" width="8" height="8" rx="1.5" fill="white" />
              </svg>
            </div>
            <span className="font-bold text-[#2E3A59] text-sm hidden sm:block">TenTwenty</span>
            <span className="text-gray-200 hidden sm:block">|</span>
            <div className="flex items-center gap-1.5 text-gray-500 text-sm hidden sm:flex">
              <Clock size={14} />
              <span>Timesheets</span>
            </div>
          </div>

          {/* User menu */}
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-[#2E3A59] flex items-center justify-center">
                <span className="text-white text-xs font-semibold">{initials}</span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-[#2E3A59] leading-none">{session?.user?.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-none">{session?.user?.email}</p>
              </div>
              <ChevronDown size={14} className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl border border-gray-100 shadow-lg py-1">
                <div className="px-3 py-2.5 border-b border-gray-100 sm:hidden">
                  <p className="text-xs font-medium text-[#2E3A59]">{session?.user?.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{session?.user?.email}</p>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-red-600 transition-colors"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
