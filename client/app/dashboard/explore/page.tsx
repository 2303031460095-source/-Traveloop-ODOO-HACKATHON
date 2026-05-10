'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { FiCalendar, FiMap, FiSun, FiCloudSnow, FiWind, FiCloud, FiPlay } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import AnimationVideoPlayer from '../../components/AnimationVideoPlayer';

interface PublicTrip {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  cover_image: string;
  public_token: string;
  author_name: string;
}

interface SeasonalSuggestion {
  title: string;
  summary: string;
  importance: string;
  history: string;
  location: string;
  image_url?: string;
}

const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

export default function ExplorePage() {
  const { token } = useAuth();
  const [trips, setTrips] = useState<PublicTrip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  
  const [activeSeason, setActiveSeason] = useState('Spring');
  const [suggestions, setSuggestions] = useState<SeasonalSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<SeasonalSuggestion | null>(null);

  useEffect(() => {
    // Set default season based on current month
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) setActiveSeason('Spring');
    else if (month >= 5 && month <= 7) setActiveSeason('Summer');
    else if (month >= 8 && month <= 10) setActiveSeason('Autumn');
    else setActiveSeason('Winter');
  }, []);

  const fetchPublicTrips = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/public/trips`);
      setTrips(res.data.trips);
    } catch (e: any) {
      toast.error(e.response?.data?.error?.message || 'Failed to fetch public trips');
    } finally {
      setLoadingTrips(false);
    }
  };

  const playCommunityTripVideo = async (trip: PublicTrip, imageUrl: string) => {
    if (!token) return toast.error('Please login to use AI features');
    const loadingToast = toast.loading('Generating AI Video Script...');
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ai/trip-script?title=${encodeURIComponent(trip.title)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const script = res.data.script;
      setPlayingVideo({
        title: trip.title,
        location: trip.title,
        summary: script.summary,
        importance: script.importance,
        history: script.history,
        image_url: imageUrl
      });
      toast.dismiss(loadingToast);
    } catch (e: any) {
      toast.error('Failed to generate script');
      toast.dismiss(loadingToast);
    }
  };

  const fetchSuggestions = async (season: string) => {
    if (!token) return;
    setLoadingSuggestions(true);
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ai/seasonal-suggestions?season=${season}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuggestions(res.data.suggestions || []);
    } catch (e: any) {
      toast.error('Failed to load seasonal suggestions');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    fetchPublicTrips();
  }, []);

  useEffect(() => {
    if (token) {
      fetchSuggestions(activeSeason);
    }
  }, [activeSeason, token]);

  const getSeasonIcon = (season: string) => {
    switch (season) {
      case 'Spring': return <FiCloud className="text-emerald-400" />;
      case 'Summer': return <FiSun className="text-yellow-400" />;
      case 'Autumn': return <FiWind className="text-orange-400" />;
      case 'Winter': return <FiCloudSnow className="text-blue-400" />;
    }
  };

  return (
    <div className="p-8 space-y-12">
      {/* Seasonal Suggestions Section */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">AI Seasonal Suggestions</h2>
          <p className="text-slate-400 mt-1">Discover the best destinations tailored for the season.</p>
        </div>
        
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {SEASONS.map(s => (
            <button
              key={s}
              onClick={() => setActiveSeason(s)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold transition whitespace-nowrap border ${
                activeSeason === s 
                  ? 'bg-white text-slate-900 border-white shadow-xl shadow-white/20 scale-105' 
                  : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/20'
              }`}
            >
              {getSeasonIcon(s)}
              {s}
            </button>
          ))}
        </div>

        {loadingSuggestions ? (
          <div className="h-32 flex items-center justify-center text-slate-400">Loading inspiring destinations...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suggestions.map((sug: any, i) => (
              <div 
                key={i} 
                onClick={() => setPlayingVideo(sug)}
                className="glass bg-slate-900/60 backdrop-blur-md rounded-3xl shadow-2xl shadow-indigo-500/20 border border-white/10 relative overflow-hidden group flex flex-col cursor-pointer hover:ring-2 hover:ring-brand-500 transition-all"
              >
                <div 
                  className="h-40 w-full bg-cover bg-center relative"
                  style={{ backgroundImage: `url(${sug.image_url || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80'})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm z-20">
                    <div className="flex items-center gap-2 bg-brand-500/90 text-white px-4 py-2 rounded-full font-bold shadow-xl transform group-hover:scale-110 transition-transform">
                      <FiPlay className="text-xl" /> Play Video
                    </div>
                  </div>
                  <div className="absolute bottom-4 right-4 text-4xl text-white opacity-80 group-hover:scale-110 transition-transform drop-shadow-md">
                    {getSeasonIcon(activeSeason)}
                  </div>
                </div>
                <div className="p-6 flex-1 relative z-10">
                  <h3 className="text-xl font-bold text-white mb-1">{sug.title}</h3>
                  <p className="text-brand-300 text-sm font-semibold mb-3">{sug.location}</p>
                  <div className="space-y-3">
                    <p className="text-slate-200 text-sm leading-relaxed line-clamp-2"><span className="font-semibold text-white">Summary:</span> {sug.summary || sug.description}</p>
                    <p className="text-slate-300 text-sm leading-relaxed line-clamp-2"><span className="font-semibold text-white">Importance:</span> {sug.importance}</p>
                    <p className="text-slate-400 text-sm leading-relaxed italic line-clamp-2"><span className="font-semibold text-slate-300 not-italic">History:</span> {sug.history}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {playingVideo && (
        <AnimationVideoPlayer 
          suggestion={playingVideo} 
          season={activeSeason} 
          onClose={() => setPlayingVideo(null)} 
        />
      )}

      {/* Community Trips Section */}
      <div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Explore Community Trips</h2>
          <p className="text-slate-400 mt-2">Discover itineraries shared by the Traveloop community.</p>
        </div>

        {loadingTrips ? (
          <div className="text-center py-20 text-slate-400">Loading explore...</div>
        ) : trips.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10">
            <p className="text-slate-400">No public trips available yet.</p>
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
                <div key={trip.id} className="glass bg-slate-900/60 backdrop-blur-md rounded-3xl overflow-hidden hover:scale-[1.02] transition-transform shadow-2xl shadow-indigo-500/20 group border border-white/5 flex flex-col">
                  <div 
                    className="h-40 w-full bg-cover bg-center relative"
                    style={{ backgroundImage: `url(${imageUrl})` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm z-20">
                      <button 
                        onClick={(e) => { e.stopPropagation(); playCommunityTripVideo(trip, imageUrl); }}
                        className="flex items-center gap-2 bg-brand-500/90 text-white px-4 py-2 rounded-full font-bold shadow-xl transform hover:scale-110 transition-transform"
                      >
                        <FiPlay className="text-xl" /> Play AI Video
                      </button>
                    </div>
                  </div>
                  <Link href={`/trip/${trip.public_token}`} target="_blank" className="p-5 flex-1 block cursor-pointer">
                    <h3 className="text-xl font-bold truncate">{trip.title}</h3>
                    <p className="text-brand-300 text-xs font-medium mt-1">by {trip.author_name}</p>
                    <p className="text-slate-400 text-sm mt-2 truncate">{trip.description || 'No description'}</p>
                    <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-300">
                      <FiCalendar />
                      {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : 'TBD'} 
                      {trip.end_date && ` - ${new Date(trip.end_date).toLocaleDateString()}`}
                    </div>
                  </Link>
                </div>
            )})}
          </div>
        )}
      </div>
    </div>
  );
}

