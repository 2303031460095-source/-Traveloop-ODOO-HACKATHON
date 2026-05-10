'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload = mode === 'signup' ? { name, email, password } : { email, password };
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}`, payload);
      
      login(res.data.token, res.data.user);
      toast.success(mode === 'signup' ? 'Account created!' : 'Welcome back!');
      router.push('/dashboard');
    } catch (e: any) {
      toast.error(e.response?.data?.error?.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass p-8 rounded-3xl max-w-md w-full shadow-2xl shadow-indigo-500/20">
        <h2 className="text-3xl font-extrabold text-center mb-8">
          {mode === 'signup' ? 'Create an Account' : 'Welcome Back'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">Name</label>
              <input 
                type="text" 
                required
                className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">Email</label>
            <input 
              type="email" 
              required
              className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">Password</label>
            <input 
              type="password" 
              required
              className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-3 mt-4 bg-brand-500 hover:bg-brand-600 rounded-3xl font-semibold transition shadow-lg shadow-brand-500/20"
          >
            {mode === 'signup' ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        <div className="mt-6 text-center text-slate-400 text-sm">
          {mode === 'signup' ? (
            <>Already have an account? <Link href="/login" className="text-brand-400 hover:underline">Log in</Link></>
          ) : (
            <>Don't have an account? <Link href="/signup" className="text-brand-400 hover:underline">Sign up</Link></>
          )}
        </div>
      </div>
    </div>
  );
}

