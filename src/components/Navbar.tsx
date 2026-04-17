"use client";

import { useState } from "react";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import { Menu, X, User, Mail } from "lucide-react"; // Install lucide-react jika belum ada

export default function Navbar({ user, profile }: { user: any, profile: any }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-[#1a1a1a] border-b border-gray-800 sticky top-0 z-50 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Sisi Kiri: Judul */}
          <div className="flex items-center">
            <Link href="/dashboard" className="text-xl font-black text-blue-500 tracking-tighter">
              KUIS<span className="text-white">INTERAKTIF</span>
            </Link>
          </div>

          {/* Sisi Reright: Desktop View */}
          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm font-bold text-white leading-none">
                {profile?.full_name || "Siswa"}
              </p>
              <p className="text-xs text-gray-400 mt-1">{user.email}</p>
            </div>
            <div className="h-8 w-[1px] bg-gray-700"></div>
            <LogoutButton />
          </div>

          {/* Hamburger Button (Mobile Only) */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-300 hover:text-white p-2 transition-colors"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu (Drawer) */}
      <div className={`md:hidden bg-[#1f1f1f] border-t border-gray-800 transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-64' : 'max-h-0'}`}>
        <div className="px-4 pt-4 pb-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-[#2a2a2a] rounded-xl border border-gray-700">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              {profile?.full_name?.[0] || "S"}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{profile?.full_name || "Siswa"}</p>
              <p className="text-[10px] text-gray-400">{user.email}</p>
            </div>
          </div>
          <div className="pt-2">
            <LogoutButton />
          </div>
        </div>
      </div>
    </nav>
  );
}