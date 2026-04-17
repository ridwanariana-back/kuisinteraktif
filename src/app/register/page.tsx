"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { UserPlus, Loader2 } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  // Username dihapus dari state
  const [formData, setFormData] = useState({ email: "", password: "", fullName: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          // Hanya mengirim full_name dan role ke metadata
          full_name: formData.fullName,
          role: 'siswa'
        }
      }
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Pendaftaran Berhasil! Silakan Login Menggunakan Email Yang Telah Didaftarkan.");
      router.push("/");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
        <h1 className="text-2xl font-bold text-slate-800 text-center flex items-center justify-center gap-2 mb-6">
          <UserPlus className="text-green-500" /> Daftar Akun Baru
        </h1>

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Input Username Dihapus agar form lebih ringkas */}
          <input 
            type="text" 
            placeholder="Nama Lengkap" 
            required 
            className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-green-500" 
            onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
          />
          <input 
            type="email" 
            placeholder="Email Aktif" 
            required 
            className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-green-500" 
            onChange={(e) => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            type="password" 
            placeholder="Password (Minimal 6 Karakter)" 
            required 
            className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-green-500" 
            onChange={(e) => setFormData({...formData, password: e.target.value})} 
          />
          
          <button disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-200 flex items-center justify-center gap-2">
            {loading ? <Loader2 className="animate-spin" /> : "Buat Akun"}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-slate-500">
          Sudah punya akun? <Link href="/" className="text-green-600 font-semibold hover:underline">Masuk di sini</Link>
        </p>
      </div>
    </main>
  );
}