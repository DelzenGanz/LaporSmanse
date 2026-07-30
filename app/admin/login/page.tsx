/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { ShieldCheck } from 'lucide-react';

import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { createClient } from '@/lib/supabase/client';

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginValues) => {
    setIsLoading(true);
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) throw error;

      // Verify if the user is actually an admin
      if (authData.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .single();

        if (profileError) throw profileError;

        if (profile?.role !== 'admin') {
          // Logout immediately if not admin
          await supabase.auth.signOut();
          toast.error('Akses ditolak. Akun ini tidak memiliki hak akses administrator.');
          return;
        }
      }

      toast.success('Login admin berhasil');
      router.push('/admin/dashboard');
      router.refresh();
      
    } catch (error: any) {
      console.error('Admin login error:', error);
      toast.error(error.message === 'Invalid login credentials' 
        ? 'Email atau password salah' 
        : error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-espresso py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brown-mid/30 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-tan/20 blur-[100px]" />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
            <ShieldCheck className="w-12 h-12 text-tan" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-display font-bold text-white">
          Portal Administrator
        </h2>
        <p className="mt-2 text-center text-sm text-cream/70">
          Sistem Pengaduan Siswa SMAN 11 Semarang
        </p>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="bg-surface/95 backdrop-blur shadow-2xl border-stone-200/50">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Email Administrator"
              type="email"
              placeholder="admin@smanse.sch.id"
              error={errors.email?.message}
              {...register('email')}
            />
            
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              className="w-full justify-center"
              loading={isLoading}
            >
              Masuk Dashboard Admin
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-stone-100 text-center">
            <Link href="/" className="text-sm font-medium text-muted hover:text-ink transition-colors">
              &larr; Kembali ke halaman utama
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
