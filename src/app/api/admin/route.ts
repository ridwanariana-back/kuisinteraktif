import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Inisialisasi Admin Client (Hanya berjalan di Server)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';
  const limit = parseInt(searchParams.get('limit') || '10');
  const page = parseInt(searchParams.get('page') || '1');
  
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    // 1. Ambil data profil dari tabel profiles
    const { data: profiles, count, error: pError } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact' })
      .eq('role', 'siswa')
      .ilike('full_name', `%${search}%`)
      .order('full_name', { ascending: true })
      .range(from, to);

    if (pError) throw pError;

    // 2. Ambil daftar user dari Auth untuk mendapatkan email
    const { data: { users }, error: uError } = await supabaseAdmin.auth.admin.listUsers();
    if (uError) throw uError;

    // 3. Gabungkan data profile dengan email dari auth
    const combinedData = profiles.map(profile => {
      const authUser = users.find(u => u.id === profile.id);
      return {
        ...profile,
        email: authUser?.email || 'Email tidak ditemukan'
      };
    });

    return NextResponse.json({ data: combinedData, count });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const { id, password, full_name } = await request.json();

  try {
    if (password) {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(id, { password });
      if (error) throw error;
    }

    if (full_name) {
      const { error } = await supabaseAdmin.from('profiles').update({ full_name }).eq('id', id);
      if (error) throw error;
    }

    return NextResponse.json({ message: 'Data berhasil diperbarui' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { id } = await request.json();
  try {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw error;
    return NextResponse.json({ message: 'User berhasil dihapus' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const { email, password, full_name } = await request.json();

  try {
    // 1. Buat user di Auth Supabase (Tanpa verifikasi email agar langsung aktif)
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name }
    });

    if (authError) throw authError;

    // Di dalam file src/app/api/admin/route.ts bagian POST
    const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .upsert({ // Menggunakan upsert lebih aman daripada insert
        id: authData.user.id, 
        full_name, 
        role: 'siswa',
        // username: full_name.toLowerCase().replace(/\s/g, '') // Opsional: isi username otomatis jika mau
    });

    if (profileError) throw profileError;

    return NextResponse.json({ message: 'Akun siswa berhasil dibuat' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}