"use client";

import { createBrowserClient } from "@supabase/ssr";
import { LogOut } from "lucide-react"; // Opsional: kalau kamu pakai lucide-react

export default function LogoutButton() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogout = async () => {
    try {
      // 1. Sign out dari Supabase (ini akan menghapus session di server-side juga)
      const { error } = await supabase.auth.signOut();
      
      if (error) throw error;

      // 2. Clear Local Storage (Pembersihan tambahan untuk keamanan)
      localStorage.clear();

      // 3. Paksa redirect ke halaman utama (Login)
      // window.location.href lebih ampuh daripada router.push untuk logout
      window.location.href = "/";
    } catch (error) {
      console.error("Error saat logout:", error);
      alert("Gagal logout, silakan coba lagi.");
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all font-medium border border-red-200"
    >
      <LogOut size={18} />
      Keluar
    </button>
  );
}