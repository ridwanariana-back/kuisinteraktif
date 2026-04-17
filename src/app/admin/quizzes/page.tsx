"use client";

import { useState, useEffect, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { generateQuizAction } from "@/lib/actions/quiz";
import { 
  Search, Eye, Trash2, BookOpen, 
  ChevronLeft, ChevronRight, X, Loader2,
  CheckCircle2, Info, Sparkles, Wand2
} from "lucide-react";

export default function DataKuisPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [formData, setFormData] = useState({
    topic: "",
    count: 5,
    difficulty: "sedang"
  });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    try {
      const { data, count, error } = await supabase
        .from("quizzes")
        .select("*", { count: "exact" })
        .ilike("title", `%${search}%`)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;
      setQuizzes(data || []);
      setTotal(count || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, page, limit, supabase]);

  useEffect(() => { fetchQuizzes(); }, [fetchQuizzes]);

  const handleDeleteQuiz = async (id: string, title: string) => {
    if (!confirm(`Hapus kuis "${title}" beserta semua nilainya?`)) return;
    try {
      const { error } = await supabase.from("quizzes").delete().eq("id", id);
      if (error) throw error;
      fetchQuizzes();
    } catch (err: any) { alert(err.message); }
  };

  const handleGenerateAI = async () => {
    if (!formData.topic) return alert("Isi tema kuis!");
    setIsGenerating(true);
    setPreviewData(null);

    const result = await generateQuizAction(formData.topic, formData.count, formData.difficulty);
    
    if (result.success && result.data) {
      setPreviewData(result.data); 
    } else {
      alert("Gagal: " + (result.error || "Cek koneksi"));
    }
    setIsGenerating(false);
  };

  return (
    <div className="space-y-6 text-white p-4">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-black uppercase flex items-center gap-2">
          <Wand2 className="text-blue-500" /> Manajemen Soal
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input 
              type="text" placeholder="Cari..."
              className="bg-[#1a1a1a] border border-gray-800 text-white pl-10 pr-4 py-2 rounded-xl text-sm outline-none focus:border-blue-500"
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select 
            className="bg-[#1a1a1a] border border-gray-800 text-white px-3 py-2 rounded-xl text-sm outline-none"
            value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
          >
            <option value={10}>10 Baris</option>
            <option value={20}>20 Baris</option>
          </select>
          <button 
            onClick={() => setIsGenerateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all"
          >
            <Sparkles size={16} /> Buat Baru
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-[#1a1a1a] border border-gray-800 rounded-[24px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#252525] text-gray-400 text-[10px] uppercase font-black tracking-widest border-b border-gray-800">
              <tr>
                <th className="px-6 py-4">Judul & Topik</th>
                <th className="px-6 py-4">Level</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {loading ? (
                <tr><td colSpan={3} className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-500" /></td></tr>
              ) : quizzes.map((q) => (
                <tr key={q.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-sm line-clamp-1">{q.title}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-tighter">Tema: {q.topic}</p>
                  </td>
                  <td className="px-6 py-4 uppercase text-[10px] font-black tracking-widest text-blue-400">{q.difficulty}</td>
                  <td className="px-6 py-4 flex justify-center gap-2">
                    <button onClick={() => { setSelectedQuiz(q); setIsModalOpen(true); }} className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"><Eye size={16} /></button>
                    <button onClick={() => handleDeleteQuiz(q.id, q.title)} className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-gray-800 flex justify-between items-center text-xs text-gray-500">
          <p>Hal {page} dari {Math.ceil(total/limit)}</p>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-1 bg-gray-800 rounded disabled:opacity-20"><ChevronLeft size={18} /></button>
            <button disabled={page * limit >= total} onClick={() => setPage(p => p + 1)} className="p-1 bg-gray-800 rounded disabled:opacity-20"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>

      {/* --- MODAL GENERATE AI --- */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" onClick={() => !isGenerating && setIsGenerateModalOpen(false)}></div>
          <div className="relative bg-[#1a1a1a] border border-gray-800 w-full max-w-5xl h-[85vh] rounded-[32px] overflow-hidden flex flex-col lg:flex-row shadow-2xl">
            <div className="w-full lg:w-80 p-8 border-r border-gray-800 space-y-6">
              <h3 className="text-xl font-black uppercase text-blue-500">AI Generator</h3>
              <div className="space-y-4">
                <input 
                  className="w-full bg-[#252525] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none"
                  placeholder="Tema Kuis..." value={formData.topic} onChange={(e) => setFormData({...formData, topic: e.target.value})}
                />
                <select className="w-full bg-[#252525] border border-gray-800 rounded-xl px-4 py-3 text-sm" value={formData.count} onChange={(e) => setFormData({...formData, count: Number(e.target.value)})}>
                  <option value={5}>5 Soal</option><option value={10}>10 Soal</option>
                </select>
                <select className="w-full bg-[#252525] border border-gray-800 rounded-xl px-4 py-3 text-sm" value={formData.difficulty} onChange={(e) => setFormData({...formData, difficulty: e.target.value})}>
                  <option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option>
                </select>
                <button 
                  onClick={handleGenerateAI} disabled={isGenerating}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-800 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all"
                >
                  {isGenerating ? <Loader2 className="animate-spin" /> : "Generate via AI"}
                </button>
              </div>
            </div>

            <div className="flex-1 p-8 overflow-y-auto bg-black/30">
              {previewData ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center pb-4 border-b border-gray-800 sticky top-0 bg-[#1a1a1a]/80 py-2 backdrop-blur-md">
                    <h4 className="font-black text-green-500 uppercase text-xs tracking-widest">Preview Berhasil Disimpan</h4>
                    <button onClick={() => { setIsGenerateModalOpen(false); fetchQuizzes(); }} className="px-6 py-2 bg-green-600 rounded-xl text-xs font-black">Selesai</button>
                  </div>
                  {previewData.questions.map((q: any, i: number) => (
                    <div key={i} className="space-y-3 pb-6 border-b border-gray-800/30">
                      <p className="text-sm font-bold text-gray-200">{i+1}. {q.question}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                        {q.options.map((opt: string, idx: number) => (
                          <div key={idx} className={`p-3 rounded-lg text-[10px] border ${q.correctAnswer === opt ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-gray-800/30 border-gray-800 text-gray-500'}`}>{opt}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-600 italic text-sm">Hasil preview muncul di sini.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal View Detail (Sama seperti sebelumnya) */}
      {isModalOpen && selectedQuiz && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-[#1a1a1a] border border-gray-800 w-full max-w-3xl h-[80vh] rounded-[32px] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-8 border-b border-gray-800 flex justify-between items-center">
              <h3 className="text-lg font-black text-white">{selectedQuiz.title}</h3>
              <button onClick={() => setIsModalOpen(false)}><X /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {selectedQuiz.questions?.map((item: any, idx: number) => (
                <div key={idx} className="space-y-4">
                  <p className="font-bold text-gray-200">{idx+1}. {item.question}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-6">
                    {item.options?.map((opt: string, i: number) => (
                      <div key={i} className={`p-3 rounded-xl border text-xs ${item.correctAnswer === opt ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-[#222]/50 border-gray-800 text-gray-500'}`}>{opt}</div>
                    ))}
                  </div>
                  <div className="ml-6 p-4 bg-blue-600/5 border border-blue-500/10 rounded-xl text-[10px] italic text-gray-400">{item.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}