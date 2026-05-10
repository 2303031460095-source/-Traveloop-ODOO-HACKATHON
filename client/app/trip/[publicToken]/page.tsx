'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
import { FiCalendar, FiMapPin, FiCheckCircle } from 'react-icons/fi';

export default function PublicTripPage() {
  const { publicToken } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/public/trip/${publicToken}`);
        setData(res.data);
      } catch (e) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [publicToken]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading trip...</div>;
  if (error || !data) return <div className="min-h-screen flex items-center justify-center text-xl text-slate-400">Public trip not found or unavailable.</div>;

  const { trip, stops, activities, budgets, notes } = data;

  return (
    <div className="min-h-screen bg-slate-900/60 backdrop-blur-md text-white pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-indigo-600 to-cyan-600 pt-20 pb-12 px-8 shadow-xl">
        <div className="max-w-5xl mx-auto">
          <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-white/30 backdrop-blur-md">
            Public Itinerary
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">{trip.title}</h1>
          <p className="text-xl text-white/80 mt-4 max-w-2xl">{trip.description}</p>
          <div className="flex items-center gap-2 mt-6 text-sm font-semibold bg-white/10 w-fit px-4 py-2 rounded-3xl border border-white/20">
            <FiCalendar />
            {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : 'TBD'} 
            {trip.end_date && ` - ${new Date(trip.end_date).toLocaleDateString()}`}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Itinerary */}
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-bold border-b border-white/10 pb-4">Itinerary</h2>
          
          {stops.length === 0 ? (
            <div className="text-slate-400">No destinations planned yet.</div>
          ) : (
            <div className="space-y-8">
              {stops.map((stop: any, idx: number) => {
                const stopActivities = activities.filter((a: any) => a.stop_id === stop.id);
                return (
                  <div key={stop.id} className="relative pl-12">
                    {/* Timeline dot */}
                    <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold shadow-lg shadow-indigo-500/20 z-10">
                      {idx + 1}
                    </div>
                    {/* Timeline line */}
                    {idx !== stops.length - 1 && (
                      <div className="absolute left-4 top-10 bottom-[-2rem] w-0.5 bg-white/10 z-0"></div>
                    )}

                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <FiMapPin className="text-indigo-400" />
                      {stop.city_name}, {stop.country}
                    </h3>

                    <div className="mt-4 space-y-3">
                      {stopActivities.map((act: any) => (
                        <div key={act.id} className="glass p-4 rounded-3xl border border-white/5">
                          <p className="font-semibold text-slate-200">{act.title}</p>
                          {act.notes && <p className="text-sm text-slate-400 mt-2">{act.notes}</p>}
                        </div>
                      ))}
                      {stopActivities.length === 0 && <div className="text-sm text-slate-500 italic">No specific activities planned.</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Notes & Info */}
        <div className="space-y-8">
          {notes && notes.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold border-b border-white/10 pb-4 mb-6">Trip Notes</h2>
              <div className="space-y-4">
                {notes.map((note: any) => (
                  <div key={note.id} className="glass p-5 rounded-3xl border border-white/5">
                    <p className="text-slate-300 whitespace-pre-wrap text-sm leading-relaxed">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass p-6 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-800 to-slate-900">
            <h3 className="text-lg font-bold mb-2">About Traveloop</h3>
            <p className="text-sm text-slate-400">
              This itinerary was created and shared using Traveloop. Plan your own trips, track budgets, and manage packing lists easily!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
