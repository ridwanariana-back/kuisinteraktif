"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminShell({ children, user, profile }: { children: React.ReactNode; user: any; profile: any }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#121212] flex">
      {/* Sidebar Utama */}
      <AdminSidebar 
        user={user} 
        profile={profile} 
        isOpen={isSidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Utama */}
        <AdminHeader 
          user={user} 
          profile={profile} 
          onMenuClick={() => setSidebarOpen(true)} 
        />
        
        <main className="p-6 md:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}