import { createClient } from '@supabase/supabase-js';

// Mengambil variabel environment yang sudah kamu buat di .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Inisialisasi client Supabase agar bisa dipakai di seluruh aplikasi
export const supabase = createClient(supabaseUrl, supabaseAnonKey);