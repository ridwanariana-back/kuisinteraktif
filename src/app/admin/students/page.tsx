"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Search, Edit, Trash2, Key, ChevronLeft, 
  ChevronRight, X, Loader2, UserPlus 
} from "lucide-react";

export default function DataSiswaPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // State untuk Modal & Form
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [modalType, setModalType] = useState<"edit" | "password" | "delete" | "add" | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin?search=${search}&limit=${limit}&page=${page}`);
      const result = await res.json();
      if (res.ok) {
        setStudents(result.data || []);
        setTotal(result.count || 0);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [search, limit, page]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleAction = async () => {
    setIsActionLoading(true);
    
    // Tentukan method berdasarkan tipe modal
    let method = "PATCH";
    if (modalType === "delete") method = "DELETE";
    if (modalType === "add") method = "POST";

    try {
      const res = await fetch("/api/admin", {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id: selectedStudent?.id, 
          full_name: formData.name, 
          email: formData.email,
          password: formData.password 
        }),
      });

      if (res.ok) {
        setModalType(null);
        setFormData({ name: "", email: "", password: "" });
        fetchStudents();
      } else {
        const err = await res.json();
        alert("Gagal: " + err.error);
      }
    } catch (err) {
      alert("Terjadi kesalahan sistem");
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Data Siswa</h1>
          <p className="text-gray-500 text-sm">Kelola akses dan informasi akun siswa.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => { setModalType("add"); setFormData({ name: "", email: "", password: "" }); }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2 active:scale-95"
          >
            <UserPlus size={18} />
            Tambah Siswa
          </button>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text"
              placeholder="Cari nama..."
              className="bg-[#1a1a1a] border border-gray-800 text-white pl-10 pr-4 py-2 rounded-xl outline-none focus:border-blue-500 text-sm w-full md:w-64 transition-all"
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          
          <select 
            className="bg-[#1a1a1a] border border-gray-800 text-white px-3 py-2 rounded-xl text-sm outline-none cursor-pointer"
            value={limit}
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
          >
            {[5, 10, 20, 50].map(l => <option key={l} value={l}>{l} Baris</option>)}
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-[#1a1a1a] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#252525] text-gray-400 text-[10px] uppercase font-black tracking-widest border-b border-gray-800">
              <tr>
                <th className="px-6 py-5">Nama Siswa</th>
                <th className="px-6 py-5">Email Terdaftar</th>
                <th className="px-6 py-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-20 text-center">
                    <Loader2 className="animate-spin mx-auto text-blue-600" size={32} />
                    <p className="text-gray-500 mt-2 text-sm italic">Menghubungkan ke database...</p>
                  </td>
                </tr>
              ) : students.length > 0 ? (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-[#222] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600/20 to-blue-600/5 text-blue-500 rounded-xl flex items-center justify-center font-black text-sm border border-blue-500/10 uppercase">
                          {student.full_name[0]}
                        </div>
                        <span className="text-white font-semibold">{student.full_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{student.email}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => { setSelectedStudent(student); setFormData({ ...formData, name: student.full_name }); setModalType("edit"); }}
                          className="p-2.5 bg-blue-600/10 text-blue-500 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                          title="Edit Nama"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => { setSelectedStudent(student); setModalType("password"); }}
                          className="p-2.5 bg-orange-600/10 text-orange-500 rounded-xl hover:bg-orange-600 hover:text-white transition-all shadow-sm"
                          title="Ganti Password"
                        >
                          <Key size={16} />
                        </button>
                        <button 
                          onClick={() => { setSelectedStudent(student); setModalType("delete"); }}
                          className="p-2.5 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                          title="Hapus Siswa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-20 text-center text-gray-500">Tidak ada data siswa yang ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="p-6 bg-[#1a1a1a] border-t border-gray-800 flex items-center justify-between">
          <p className="text-xs text-gray-500 italic font-medium">Total: {total} Siswa</p>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)} 
              className="p-2 bg-[#252525] text-gray-400 rounded-lg hover:text-white disabled:opacity-20 transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-black text-white px-4 py-2 bg-[#252525] rounded-xl border border-gray-800">Hal {page}</span>
            <button 
              disabled={page * limit >= total} 
              onClick={() => setPage(p => p + 1)} 
              className="p-2 bg-[#252525] text-gray-400 rounded-lg hover:text-white disabled:opacity-20 transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* --- DYNAMIC MODAL SYSTEM --- */}
      {modalType && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setModalType(null)}></div>
          <div className="relative bg-[#1a1a1a] border border-gray-800 w-full max-w-md rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-black text-white capitalize">{modalType === 'add' ? 'Tambah Siswa Baru' : modalType + ' Akun'}</h3>
                {modalType !== 'add' && <p className="text-gray-500 text-xs mt-1 font-medium">{selectedStudent?.full_name}</p>}
              </div>
              <button onClick={() => setModalType(null)} className="text-gray-500 hover:text-white transition-colors"><X size={24} /></button>
            </div>

            <div className="space-y-4">
              {modalType === "add" && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-gray-500 ml-1">Nama Lengkap</label>
                    <input type="text" className="w-full bg-[#252525] border border-gray-700 rounded-2xl p-4 text-white outline-none focus:border-blue-500" placeholder="Contoh: Ridwan Ariana" onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-gray-500 ml-1">Email Siswa</label>
                    <input type="email" className="w-full bg-[#252525] border border-gray-700 rounded-2xl p-4 text-white outline-none focus:border-blue-500" placeholder="siswa@sekolah.com" onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-gray-500 ml-1">Password</label>
                    <input type="password" className="w-full bg-[#252525] border border-gray-700 rounded-2xl p-4 text-white outline-none focus:border-blue-500" placeholder="Minimal 6 karakter" onChange={(e) => setFormData({...formData, password: e.target.value})} />
                  </div>
                </>
              )}

              {modalType === "edit" && (
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-500 ml-1">Nama Lengkap Baru</label>
                  <input type="text" className="w-full bg-[#252525] border border-gray-700 rounded-2xl p-4 text-white outline-none focus:border-blue-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
              )}

              {modalType === "password" && (
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-500 ml-1">Password Baru</label>
                  <input type="password" className="w-full bg-[#252525] border border-gray-700 rounded-2xl p-4 text-white outline-none focus:border-orange-500" placeholder="Minimal 6 karakter" onChange={(e) => setFormData({...formData, password: e.target.value})} />
                </div>
              )}

              {modalType === "delete" && (
                <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-[24px]">
                  <p className="text-red-500 text-sm leading-relaxed font-semibold">
                    Apakah Anda yakin? Akun ini dan semua riwayat kuisnya akan dihapus permanen dari server.
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-6">
                <button onClick={() => setModalType(null)} className="flex-1 py-4 bg-[#252525] text-white rounded-2xl font-bold text-sm hover:bg-[#333] transition-all">Batal</button>
                <button 
                  onClick={handleAction} 
                  disabled={isActionLoading}
                  className={`flex-1 py-4 rounded-2xl font-bold text-sm text-white flex justify-center items-center shadow-lg transition-all active:scale-95 ${
                    modalType === 'delete' ? 'bg-red-600 hover:bg-red-700 shadow-red-900/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/20'
                  }`}
                >
                  {isActionLoading ? <Loader2 className="animate-spin" size={20} /> : "Simpan Data"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}