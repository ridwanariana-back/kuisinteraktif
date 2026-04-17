import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import QuizClient from "@/components/QuizClient";

interface QuizPageProps {
  params: Promise<{ id: string }>;
}

export default async function QuizPage({ params }: QuizPageProps) {
  // 1. Unwrap params (Standar Next.js 15)
  const { id } = await params;
  
  const supabase = await createClient();

  // 2. Ambil data kuis dari Supabase
  const { data: quiz, error } = await supabase
    .from("quizzes")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !quiz) {
    notFound();
  }

  // Pastikan questions adalah array yang valid
  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            {quiz.title}
          </h1>
          <div className="mt-4 flex items-center justify-center gap-3 text-sm">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold">
              {quiz.topic}
            </span>
            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full font-semibold capitalize">
              {quiz.difficulty}
            </span>
          </div>
        </div>

        {/* 3. Masukkan Komponen Client Interaktif */}
        {questions.length > 0 ? (
          <QuizClient questions={questions} quizId={quiz.id} />
        ) : (
          <div className="text-center p-10 bg-white rounded-2xl border-2 border-dashed">
            <p className="text-gray-500">Kuis ini tidak memiliki pertanyaan.</p>
          </div>
        )}
      </div>
    </div>
  );
}