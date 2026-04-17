"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

interface Question {
  question: string;
  options: string[];
  correctAnswer: string; // Pastikan nama property sesuai dengan JSON dari Gemini
  explanation?: string;
}

interface QuizClientProps {
  questions: Question[];
  quizId: string;
}

export default function QuizClient({ questions, quizId }: QuizClientProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleSelect = (index: number, option: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [index]: option }));
  };

  // Ganti bagian handleSubmit saja di QuizClient.tsx
const handleSubmit = async () => {
  if (Object.keys(selectedAnswers).length < questions.length) {
    alert("Waduh, isi semua soal dulu ya!");
    return;
  }

  setIsSubmitting(true);
  try {
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correctAnswer) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const { data: { user } } = await supabase.auth.getUser();

    // Tambahkan pengecekan ini:
    if (!user) {
    alert("Sesi kamu sudah habis, silakan login ulang.");
    return;
    }

    // UPDATE: Masukkan selectedAnswers ke kolom student_answers
    const { error } = await supabase.from("quiz_results").insert({
      quiz_id: quizId,
      user_id: user.id,
      score: score,
      total_questions: questions.length,
      correct_answers: correctCount,
      student_answers: selectedAnswers // SIMPAN JAWABAN SISWA DI SINI
    });

    if (error) throw error;
    alert(`Skor kamu: ${score}`);
    router.push("/dashboard");
    router.refresh();
  } catch (err: any) {
    alert("Gagal simpan: " + err.message);
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="space-y-6 pb-20">
      {questions.map((q, index) => (
        <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex gap-4">
            <span className="flex-none flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-lg font-bold">
              {index + 1}
            </span>
            <h3 className="text-lg font-medium text-gray-800 leading-relaxed">
              {q.question}
            </h3>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3">
            {q.options.map((option, i) => {
              const isSelected = selectedAnswers[index] === option;
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(index, option)}
                  className={`flex items-center justify-between p-4 border-2 rounded-xl text-left transition-all duration-200 ${
                    isSelected 
                      ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100" 
                      : "border-gray-100 hover:border-blue-300"
                  }`}
                >
                  <span className={`${isSelected ? "text-blue-700 font-bold" : "text-gray-700"}`}>
                    {option}
                  </span>
                  <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${
                    isSelected ? "border-blue-600 bg-blue-600" : "border-gray-300"
                  }`}>
                    {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t md:relative md:bg-transparent md:border-none md:p-0">
        <button 
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="max-w-3xl mx-auto w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Menyimpan Hasil..." : "Selesaikan Kuis & Kirim"}
        </button>
      </div>
    </div>
  );
}