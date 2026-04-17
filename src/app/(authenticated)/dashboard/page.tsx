import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select(`*, quiz_results!left (id, score)`)
    .eq("quiz_results.user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-[#fcfcfc]">

      <main className="max-w-7xl mx-auto p-6 md:p-8">
        <header className="mb-10 mt-4 text-center md:text-left">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            Halo, {profile?.full_name?.split(' ')[0] || "Siswa"}! 👋
          </h2>
          <p className="text-gray-500 mt-1">Siap untuk tantangan baru hari ini?</p>
        </header>

        {/* Grid Kartu Kuis */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8">
          {quizzes?.map((quiz) => {
            const hasTaken = quiz.quiz_results && quiz.quiz_results.length > 0;
            const latestResult = hasTaken ? quiz.quiz_results[0] : null;

            return (
              <div key={quiz.id} className="bg-white rounded-[32px] p-7 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                {/* ... (Isi card sama seperti sebelumnya) ... */}
                <div>
                   <div className="flex justify-between items-center mb-5">
                      <span className="px-3 py-1 bg-gray-100 rounded-lg text-[10px] font-black text-gray-500 uppercase tracking-widest">
                        {quiz.topic}
                      </span>
                      {hasTaken && (
                        <div className="text-right">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Skor</p>
                          <p className="text-2xl font-black text-green-600 leading-none">{latestResult.score}</p>
                        </div>
                      )}
                   </div>
                   <h3 className="text-xl font-bold text-gray-800 mb-6">{quiz.title}</h3>
                </div>

                <Link href={hasTaken ? `/quiz/result/${quiz.id}` : `/quiz/${quiz.id}`}>
                  <button className={`w-full py-4 rounded-2xl font-bold transition-all ${
                    hasTaken 
                      ? "bg-gray-100 text-gray-700 hover:bg-gray-200" 
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100"
                  }`}>
                    {hasTaken ? "Hasil & Review" : "Mulai Ujian"}
                  </button>
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}