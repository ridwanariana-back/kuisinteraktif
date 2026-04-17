"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { LogOut, Loader2 } from "lucide-react";

export default function LogoutButtonAdmin() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await supabase.auth.signOut();
      window.location.href = "/";
    } catch (error) {
      console.error("Gagal logout:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <button 
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-xl transition-all font-medium mt-10 disabled:opacity-50"
    >
      {isLoggingOut ? (
        <Loader2 className="animate-spin" size={20} />
      ) : (
        <LogOut size={20} />
      )}
      {isLoggingOut ? "Mengeluarkan..." : "Keluar"}
    </button>
  );
}