"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  LogOut, 
  Loader2,
  X 
} from "lucide-react";

interface SidebarProps {
  user: any;
  profile: any;
  isOpen: boolean; // Status buka/tutup
  onClose: () => void; // Fungsi menutup menu
}

export default function AdminSidebar({ user, profile, isOpen, onClose }: SidebarProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const menuItems = [
    { name: "Dashboard", href: "/admin", icon: <LayoutDashboard size={20} /> },
    { name: "Data Siswa", href: "/admin/students", icon: <Users size={20} /> },
    { name: "Data Soal", href: "/admin/quizzes", icon: <BookOpen size={20} /> },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await supabase.auth.signOut();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Overlay: Klik di luar menu untuk menutup (Mobile) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-[60] md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-[70] w-64 bg-[#1a1a1a] border-r border-gray-800 flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} 
        md:translate-x-0 md:static
      `}>
        {/* Logo & Tombol Close (Mobile Only) */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-800">
          <span className="text-xl font-black text-blue-500 tracking-tighter">
            ADMIN<span className="text-white">PANEL</span>
          </span>
          <button onClick={onClose} className="md:hidden text-gray-400">
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href} 
                onClick={onClose} // Tutup menu setelah klik
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  isActive 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                  : "text-gray-400 hover:text-white hover:bg-[#252525]"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-gray-800 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center font-bold text-blue-500 border border-gray-700 uppercase">
              {profile?.full_name?.[0] || user?.email?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{profile?.full_name || "Admin"}</p>
              <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-xl transition-all font-bold text-sm disabled:opacity-50"
          >
            {isLoggingOut ? <Loader2 className="animate-spin" size={18} /> : <LogOut size={18} />}
            {isLoggingOut ? "Keluar..." : "Keluar Sesi"}
          </button>
        </div>
      </aside>
    </>
  );
}