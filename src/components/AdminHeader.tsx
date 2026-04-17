"use client";

import { Menu } from "lucide-react";

export default function AdminHeader({ user, profile, onMenuClick }: { user: any; profile: any; onMenuClick: () => void }) {
  return (
    <header className="h-16 bg-[#1a1a1a] border-b border-gray-800 flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {/* Sekarang tombol ini berfungsi memanggil onMenuClick */}
        <button 
          onClick={onMenuClick}
          className="md:hidden text-gray-400 hover:text-white p-1"
        >
          <Menu size={24} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <h2 className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">
            Administrator System
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-xs font-black text-white leading-none">{profile?.full_name}</p>
          <p className="text-[10px] text-gray-500 mt-1">{user?.email}</p>
        </div>
        <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-sm uppercase">
          {profile?.full_name?.[0] || user?.email?.[0]}
        </div>
      </div>
    </header>
  );
}