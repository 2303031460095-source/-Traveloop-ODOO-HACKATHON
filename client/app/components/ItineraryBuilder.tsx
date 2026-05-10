'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiMapPin, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ItineraryBuilder({ tripId }: { tripId: string }) {
  const [stops, setStops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newStop, setNewStop] = useState({ city_name: '', country: '' });
  const [newActivity, setNewActivity] = useState<{stopId: string | null, title: string}>({ stopId: null, title: '' });

  const fetchStops = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/stops/${tripId}`);
      
      // Fetch activities for each stop
      const stopsData = res.data.stops;
      const stopsWithActivities = await Promise.all(stopsData.map(async (stop: any) => {
        const actRes = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/activities/${stop.id}`);
        return { ...stop, activities: actRes.data.activities };
      }));
      
      setStops(stopsWithActivities);
    } catch (e: any) {
      toast.error('Failed to load itinerary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStops();
  }, [tripId]);

  const handleAddStop = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/stops`, {
        trip_id: tripId,
        city_name: newStop.city_name,
        country: newStop.country,
        stop_order: stops.length + 1
      });
      setNewStop({ city_name: '', country: '' });
      fetchStops();
      toast.success('Stop added');
    } catch (e: any) {
      toast.error('Failed to add stop');
    }
  };

  const handleDeleteStop = async (stopId: string) => {
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/stops/${stopId}`);
      fetchStops();
      toast.success('Stop removed');
    } catch (e) {
      toast.error('Failed to remove stop');
    }
  };

  const handleAddActivity = async (e: React.FormEvent, stopId: string) => {
    e.preventDefault();
    if (newActivity.stopId !== stopId || !newActivity.title) return;
    
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/activities`, {
        stop_id: stopId,
        title: newActivity.title
      });
      setNewActivity({ stopId: null, title: '' });
      fetchStops();
      toast.success('Activity added');
    } catch (e) {
      toast.error('Failed to add activity');
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/activities/${activityId}`);
      fetchStops();
      toast.success('Activity removed');
    } catch (e) {
      toast.error('Failed to remove activity');
    }
  };

  if (loading) return <div>Loading itinerary...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Add Stop Form */}
      <div className="glass p-6 rounded-3xl border border-white/10 shadow-2xl shadow-indigo-500/20">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><FiMapPin /> Add a Destination</h3>
        <form onSubmit={handleAddStop} className="flex gap-4">
          <input 
            type="text"
            placeholder="City (e.g. Paris)"
            required
            value={newStop.city_name}
            onChange={e => setNewStop({...newStop, city_name: e.target.value})}
            className="flex-1 bg-slate-800/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
          />
          <input 
            type="text"
            placeholder="Country (e.g. France)"
            required
            value={newStop.country}
            onChange={e => setNewStop({...newStop, country: e.target.value})}
            className="flex-1 bg-slate-800/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
          />
          <button type="submit" className="px-6 py-2 bg-brand-500 hover:bg-brand-600 rounded-3xl font-semibold transition">
            Add
          </button>
        </form>
      </div>

      {/* Itinerary List */}
      <div className="space-y-6">
        {stops.map((stop, index) => (
          <div key={stop.id} className="bg-slate-800/60 backdrop-blur-md border border-white/5 rounded-3xl overflow-hidden relative">
            {/* Timeline Line */}
            {index !== stops.length - 1 && (
              <div className="absolute left-10 top-20 bottom-0 w-0.5 bg-brand-500/30 z-0"></div>
            )}
            
            <div className="p-6 relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center font-bold text-sm shadow-lg shadow-brand-500/20">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{stop.city_name}, {stop.country}</h2>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeleteStop(stop.id)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-3xl transition"
                >
                  <FiTrash2 />
                </button>
              </div>

              {/* Activities */}
              <div className="ml-12 pl-4 border-l-2 border-slate-700 space-y-3">
                {stop.activities?.map((activity: any) => (
                  <div key={activity.id} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-3xl border border-white/5">
                    <span className="font-medium text-slate-200">{activity.title}</span>
                    <button 
                      onClick={() => handleDeleteActivity(activity.id)}
                      className="text-slate-500 hover:text-red-400 transition"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}

                {/* Add Activity Form */}
                <form 
                  onSubmit={(e) => handleAddActivity(e, stop.id)}
                  className="flex gap-2 mt-4"
                >
                  <input 
                    type="text"
                    placeholder="Add an activity..."
                    value={newActivity.stopId === stop.id ? newActivity.title : ''}
                    onChange={e => setNewActivity({ stopId: stop.id, title: e.target.value })}
                    className="flex-1 bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                  <button type="submit" className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition">
                    Add
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}

        {stops.length === 0 && (
          <div className="text-center py-12 text-slate-400 glass rounded-3xl border border-white/5">
            Your itinerary is empty. Add a destination above to start planning!
          </div>
        )}
      </div>
    </div>
  );
}
