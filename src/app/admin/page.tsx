import { createClient } from "@/utils/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // 1. Hitung Jumlah Kuis
  const { count: quizCount } = await supabase
    .from("quizzes")
    .select("*", { count: "exact", head: true });

  // 2. Hitung Jumlah Siswa (Filter user yang BUKAN admin)
  // Catatan: Asumsinya kamu punya kolom 'role' di tabel 'profiles'
  const { count: studentCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "siswa");

  // 3. Ambil Kuis Terbaru (Tambahan agar dashboard lebih informatif)
  const { data: recentQuizzes } = await supabase
    .from("quizzes")
    .select("title, topic, created_at")
    .order("created_at", { ascending: false })
    .limit(3);

  return (
    <div className="space-y-8">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Ringkasan aktivitas sistem kuis kamu hari ini.</p>
      </div>

      {/* Statistik Cards (Sama rata kiri dan kanan) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card Kuis */}
        <div className="bg-[#1a1a1a] p-8 rounded-[32px] border border-gray-800 shadow-xl flex items-center justify-between group hover:border-blue-500 transition-all">
          <div>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Total Kuis</p>
            <h3 className="text-4xl font-black text-white">{quizCount || 0}</h3>
          </div>
          <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>

        {/* Card Siswa */}
        <div className="bg-[#1a1a1a] p-8 rounded-[32px] border border-gray-800 shadow-xl flex items-center justify-between group hover:border-green-500 transition-all">
          <div>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Total Siswa</p>
            <h3 className="text-4xl font-black text-white">{studentCount || 0}</h3>
          </div>
          <div className="w-14 h-14 bg-green-600/10 rounded-2xl flex items-center justify-center text-green-500 group-hover:bg-green-600 group-hover:text-white transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Baris Baru: Info Tambahan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kuis Terbaru */}
        <div className="lg:col-span-2 bg-[#1a1a1a] rounded-[32px] border border-gray-800 p-6">
          <h4 className="text-lg font-bold text-white mb-4">Kuis Baru Ditambahkan</h4>
          <div className="space-y-4">
            {recentQuizzes?.map((quiz, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-[#252525] rounded-2xl border border-gray-700">
                <div>
                  <p className="text-white font-bold">{quiz.title}</p>
                  <p className="text-xs text-gray-500">{quiz.topic}</p>
                </div>
                <span className="text-[10px] text-gray-600 font-mono">
                  {new Date(quiz.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Aksi Cepat */}
        <div className="bg-[#1a1a1a] rounded-[32px] border border-gray-800 p-6 flex flex-col justify-center">
          <h4 className="text-lg font-bold text-white mb-4">Aksi Cepat</h4>
          <div className="space-y-3">
            <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all text-sm">
              + Buat Kuis Baru
            </button>
            <button className="w-full py-3 bg-[#252525] hover:bg-[#333] text-gray-300 rounded-xl font-bold transition-all text-sm">
              Kelola User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}