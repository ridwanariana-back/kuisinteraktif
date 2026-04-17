"use server";

import { createClient } from "@/utils/supabase/server";

export async function generateQuizAction(topic: string, count: number, difficulty: string) {
  const supabase = await createClient();

  // 1. Cek User
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Silakan login terlebih dahulu.");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key Gemini tidak ditemukan di .env.local");

  // 2. Buat Prompt yang lebih ketat agar JSON tidak rusak
  const promptText = `
    Hasilkan kuis interaktif tentang "${topic}" dengan tingkat kesulitan "${difficulty}".
    Buatlah tepat ${count} soal.
    Format output HARUS JSON murni array of objects tanpa teks pembuka/penutup:
    [
      {
        "question": "Pertanyaan",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": "Jawaban Benar",
        "explanation": "Penjelasan singkat"
      }
    ]
  `;

  try {
    // 3. Gunakan Model Gemini 3 Flash Preview (Sesuai AI Studio kamu)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            // Memaksa model mengeluarkan JSON murni agar tidak error saat parsing
            responseMimeType: "application/json" 
          }
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Detail Error API:", errorData);
      throw new Error(`Google API Error: ${response.status}`);
    }

    const resData = await response.json();
    
    // Pastikan navigasi ke text benar
    const rawText = resData.candidates[0].content.parts[0].text;
    
    // Safety parse: terkadang AI masih memberikan markdown meskipun sudah diminta JSON
    const questions = JSON.parse(rawText.replace(/```json|```/g, "").trim());

    // 4. Simpan ke Supabase
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        title: `Kuis ${topic} (${difficulty})`,
        topic: topic,
        difficulty: difficulty,
        created_by: user.id,
        questions: questions
      })
      .select()
      .single();

    if (quizError) throw new Error("Gagal simpan ke database: " + quizError.message);

    // Return data lengkap agar modal preview di page.tsx bisa tampil
    return { 
      success: true, 
      quizId: quiz.id,
      data: quiz 
    };

  } catch (error: any) {
    console.error("Final Error Logic:", error);
    return { success: false, error: error.message || "Terjadi kesalahan sistem." };
  }
}