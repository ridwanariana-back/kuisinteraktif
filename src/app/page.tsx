"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link"; // PERBAIKAN: Import dari next/link
import { LogIn } from "lucide-react"; // Kalau mau pakai icon, pakai nama icon yang benar

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert("Gagal Login: " + error.message);
      } else if (data.session) {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 font-sans text-gray-900">
      <div className="w-full max-w-[450px]">
        {/* Brand Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-blue-600 tracking-tighter">
            KUIS<span className="text-gray-800">INTERAKTIF</span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium italic">
            "Upgrade wawasanmu dengan cara yang seru!"
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white p-8 rounded-[32px] shadow-2xl shadow-blue-100 border border-gray-100">
          <div className="mb-8 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-gray-800">Selamat Datang</h2>
            <p className="text-sm text-gray-500">Silakan login untuk mulai mengerjakan kuis.</p>
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Email</label>
              <input
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="flex justify-end pr-1">
              <Link
                href="/forgot-password"
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Lupa Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:bg-blue-300 mt-4"
            >
              {loading ? "Menghubungkan..." : "Masuk Sekarang"}
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-500 text-sm">
              Belum punya akun?{" "}
              <Link href="/register" className="text-blue-600 font-black hover:underline tracking-tight">
                DAFTAR GRATIS
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}