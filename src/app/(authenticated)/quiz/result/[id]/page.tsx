import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function QuizResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*, quiz_results(*)")
    .eq("id", id)
    .single();

  if (!quiz) notFound();

  const result = quiz.quiz_results?.[0];
  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  // Ambil data jawaban siswa dari database
  const studentAnswers = result?.student_answers || {};

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-200 text-center mb-10">
          <h1 className="text-2xl font-bold text-gray-800">Hasil Review</h1>
          <p className="text-blue-600 font-bold text-5xl mt-4">{result?.score}%</p>
          <Link href="/dashboard">
            <button className="mt-6 text-sm text-gray-500 hover:underline"> Kembali ke Dashboard </button>
          </Link>
        </div>

        <div className="space-y-6">
          {questions.map((q: any, index: number) => {
            const userAnswer = studentAnswers[index]; // Jawaban yang dipilih siswa
            const isCorrect = userAnswer === q.correctAnswer;

            return (
              <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3">
                    <span className="w-8 h-8 bg-gray-100 flex items-center justify-center rounded-lg font-bold">{index + 1}</span>
                    <p className="text-lg font-medium text-gray-800">{q.question}</p>
                  </div>
                  {isCorrect ? (
                    <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold">BENAR</span>
                  ) : (
                    <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">SALAH</span>
                  )}
                </div>

                <div className="space-y-2 mt-4">
                  {q.options.map((opt: string, i: number) => {
                    const isSelected = opt === userAnswer;
                    const isKey = opt === q.correctAnswer;
                    
                    // Logika Warna:
                    // 1. Hijau jika ini Kunci Jawaban
                    // 2. Merah jika ini pilihan siswa tapi SALAH
                    let borderClass = "border-gray-100";
                    let bgClass = "bg-gray-50";
                    
                    if (isKey) {
                      borderClass = "border-green-500";
                      bgClass = "bg-green-50";
                    } else if (isSelected && !isCorrect) {
                      borderClass = "border-red-500";
                      bgClass = "bg-red-50";
                    }

                    return (
                      <div key={i} className={`p-4 rounded-xl border-2 flex justify-between items-center ${borderClass} ${bgClass}`}>
                        <span className={`text-sm ${isKey ? "text-green-700 font-bold" : isSelected ? "text-red-700 font-bold" : "text-gray-500"}`}>
                          {opt}
                        </span>
                        {isKey && <span className="text-[10px] bg-green-600 text-white px-2 py-0.5 rounded uppercase">Kunci</span>}
                        {isSelected && !isKey && <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded uppercase">Pilihanmu</span>}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="mt-5 p-4 bg-blue-50 rounded-xl border border-blue-100 text-sm">
                    <span className="font-bold text-blue-800">💡 Pembahasan:</span>
                    <p className="text-blue-700 mt-1">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}