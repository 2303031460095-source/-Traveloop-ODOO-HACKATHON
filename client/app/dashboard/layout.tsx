'use client';

import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiLogOut, FiHome, FiCompass } from 'react-icons/fi';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return null; // Prevent rendering until redirect

  return (
    <div className="flex h-screen bg-slate-900/60 backdrop-blur-md text-white">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-white/10 flex flex-col">
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-tight text-brand-400">Traveloop</h2>
          <p className="text-sm text-slate-400 mt-1">Welcome, {user.name.split(' ')[0]}</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-3xl hover:bg-white/5 transition">
            <FiHome className="text-lg" />
            <span>My Trips</span>
          </Link>
          <Link href="/dashboard/explore" className="flex items-center gap-3 px-4 py-3 rounded-3xl hover:bg-white/5 transition">
            <FiCompass className="text-lg" />
            <span>Explore</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-3xl hover:bg-red-500/10 text-red-400 transition"
          >
            <FiLogOut className="text-lg" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
