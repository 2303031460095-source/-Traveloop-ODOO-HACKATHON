'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';
import { FiPlus, FiCalendar } from 'react-icons/fi';
import toast from 'react-hot-toast';

interface Trip {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  cover_image: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTrip, setNewTrip] = useState({ title: '', description: '', start_date: '', end_date: '' });

  const fetchTrips = async () => {
    try {
      if (!user) return;
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/${user.id}`);
      setTrips(res.data.trips);
    } catch (e: any) {
      toast.error(e.response?.data?.error?.message || 'Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips`, newTrip);
      setTrips([res.data.trip, ...trips]);
      setShowModal(false);
      setNewTrip({ title: '', description: '', start_date: '', end_date: '' });
      toast.success('Trip created!');
    } catch (e: any) {
      toast.error(e.response?.data?.error?.message || 'Failed to create trip');
    }
  };

  if (loading) return <div className="p-8">Loading trips...</div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Trips</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 rounded-3xl transition font-semibold shadow-2xl shadow-indigo-500/20"
        >
          <FiPlus /> New Trip
        </button>
      </div>

      {trips.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10">
          <p className="text-slate-400 mb-4">You haven't planned any trips yet.</p>
          <button 
            onClick={() => setShowModal(true)}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-3xl transition"
          >
            Start Planning
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map(trip => {
            const DEFAULT_IMAGES = [
              'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80',
              'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
              'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80',
              'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80',
              'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80'
            ];
            const hash = (trip.id || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const imageUrl = trip.cover_image || DEFAULT_IMAGES[hash % DEFAULT_IMAGES.length];

            return (
            <Link href={`/dashboard/trips/${trip.id}`} key={trip.id}>
              <div className="glass bg-slate-900/60 backdrop-blur-md rounded-3xl overflow-hidden hover:scale-[1.02] transition-transform shadow-2xl shadow-indigo-500/20 group cursor-pointer border border-white/5">
                <div 
                  className="h-40 w-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${imageUrl})` }}
                />
                <div className="p-5">
                  <h3 className="text-xl font-bold truncate">{trip.title}</h3>
                  <p className="text-slate-400 text-sm mt-1 truncate">{trip.description || 'No description'}</p>
                  <div className="mt-4 text-xs font-medium text-brand-300">
                    {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : 'TBD'} 
                    {trip.end_date && ` - ${new Date(trip.end_date).toLocaleDateString()}`}
                  </div>
                </div>
              </div>
            </Link>
          )})}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800/60 backdrop-blur-md p-6 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl shadow-indigo-500/20">
            <h2 className="text-2xl font-bold mb-4">Create New Trip</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-300">Title</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                  value={newTrip.title}
                  onChange={e => setNewTrip({...newTrip, title: e.target.value})}
                  placeholder="e.g. Summer in Tokyo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-300">Description</label>
                <textarea 
                  className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                  value={newTrip.description}
                  onChange={e => setNewTrip({...newTrip, description: e.target.value})}
                  placeholder="Optional"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-300">Start Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                    value={newTrip.start_date}
                    onChange={e => setNewTrip({...newTrip, start_date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-300">End Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                    value={newTrip.end_date}
                    onChange={e => setNewTrip({...newTrip, end_date: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 rounded-3xl bg-slate-700 hover:bg-slate-600 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 rounded-3xl bg-brand-500 hover:bg-brand-600 transition font-semibold"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
