import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // 1. Cek Sesi (Satpam Otomatis)
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/");
  }

  // 2. Ambil Profil User
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar ini akan muncul di SEMUA halaman di dalam folder (authenticated) */}
      <Navbar user={user} profile={profile} />
      
      {/* Children ini adalah isi dari dashboard, quiz, dll */}
      <main>
        {children}
      </main>
    </div>
  );
}