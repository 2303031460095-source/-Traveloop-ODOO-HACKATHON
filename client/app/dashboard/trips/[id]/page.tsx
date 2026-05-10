'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiMap, FiDollarSign, FiBriefcase, FiFileText, FiCopy, FiEdit2, FiTrash2, FiImage, FiVolume2, FiMapPin } from 'react-icons/fi';
import Link from 'next/link';
import ItineraryBuilder from '../../../components/ItineraryBuilder';
import BudgetDashboard from '../../../components/BudgetDashboard';
import PackingList from '../../../components/PackingList';
import Notes from '../../../components/Notes';

export default function TripDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '', start_date: '', end_date: '' });
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        if (!user || !id) return;
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/by-id/${id}`);
        setTrip(res.data.trip);
        setEditForm({
          title: res.data.trip.title || '',
          description: res.data.trip.description || '',
          start_date: res.data.trip.start_date ? res.data.trip.start_date.split('T')[0] : '',
          end_date: res.data.trip.end_date ? res.data.trip.end_date.split('T')[0] : ''
        });
      } catch (e: any) {
        toast.error('Failed to load trip details');
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [id, user, router]);

  if (loading) return <div className="p-8">Loading trip details...</div>;
  if (!trip) return null;

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.put(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/by-id/${id}`, editForm);
      setTrip(res.data.trip);
      setShowEditModal(false);
      toast.success('Trip updated successfully!');
    } catch (e) {
      toast.error('Failed to update trip');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this trip? This action cannot be undone.')) return;
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/by-id/${id}`);
      toast.success('Trip deleted');
      router.push('/dashboard');
    } catch (e) {
      toast.error('Failed to delete trip');
    }
  };

  const handleGenerateCover = async () => {
    setIsGeneratingCover(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ai/generate-cover`, {
        title: editForm.title,
        description: editForm.description
      });
      // Save it directly to the trip via update
      const updateRes = await axios.put(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/by-id/${id}`, {
        ...editForm,
        cover_image: res.data.imageUrl
      });
      setTrip(updateRes.data.trip);
      toast.success('AI Cover generated successfully!');
    } catch (e) {
      toast.error('Failed to generate cover');
    } finally {
      setIsGeneratingCover(false);
    }
  };

  const handleGenerateAudio = async () => {
    setIsGeneratingAudio(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ai/generate-audio`, { tripId: id });
      if (res.data.audioUrl === 'mock-audio') {
         toast.success('Using browser AI voice (English)!');
         
         if ('speechSynthesis' in window) {
           const utterance = new SpeechSynthesisUtterance(res.data.script);
           utterance.lang = 'en-US';
           
           // Optional: Try to find a good English voice
           const voices = window.speechSynthesis.getVoices();
           const englishVoice = voices.find(v => v.lang.startsWith('en-US') && v.name.includes('Google')) 
                             || voices.find(v => v.lang.startsWith('en-US'));
           if (englishVoice) {
             utterance.voice = englishVoice;
           }
           
           window.speechSynthesis.speak(utterance);
         }
      } else {
         toast.success('Audio Summary generated successfully!');
      }
      // Re-fetch to get audio_url
      const tripRes = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/by-id/${id}`);
      setTrip(tripRes.data.trip);
    } catch (e) {
      toast.error('Failed to generate audio');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const tabs = [
    { id: 'itinerary', label: 'Itinerary', icon: <FiMap /> },
    { id: 'map', label: 'Map', icon: <FiMapPin /> },
    { id: 'budget', label: 'Budget', icon: <span className="font-bold text-lg leading-none">₹</span> },
    { id: 'packing', label: 'Packing', icon: <FiBriefcase /> },
    { id: 'notes', label: 'Notes', icon: <FiFileText /> },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-slate-800/60 backdrop-blur-md border-b border-white/10 p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-2 hover:bg-white/10 rounded-full transition text-slate-400 hover:text-white">
              <FiArrowLeft className="text-xl" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight">{trip.title}</h1>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${trip.is_public ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                  {trip.is_public ? 'Public' : 'Private'}
                </span>
              </div>
              {trip.start_date && (
                <p className="text-brand-400 font-medium text-sm mt-1">
                  {new Date(trip.start_date).toLocaleDateString()} {trip.end_date && `- ${new Date(trip.end_date).toLocaleDateString()}`}
                </p>
              )}
              {trip.audio_url && trip.audio_url !== 'mock-audio' && (
                <div className="mt-3">
                  <audio controls src={`${process.env.NEXT_PUBLIC_API_BASE_URL}${trip.audio_url}`} className="h-8 shadow-2xl shadow-indigo-500/20" />
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!trip.audio_url && (
              <button
                onClick={handleGenerateAudio}
                disabled={isGeneratingAudio}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-3xl transition text-sm font-semibold disabled:opacity-50"
                title="Generate Audio Guide"
              >
                <FiVolume2 /> {isGeneratingAudio ? 'Generating...' : 'Audio Guide'}
              </button>
            )}
            {trip.is_public && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/trip/${trip.public_token}`);
                  toast.success('Public link copied to clipboard!');
                }}
                className="flex items-center gap-2 px-3 py-2 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 rounded-3xl transition text-sm font-semibold"
                title="Copy Public Link"
              >
                <FiCopy /> Copy Link
              </button>
            )}
            <button
              onClick={async () => {
                try {
                  const res = await axios.put(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/by-id/${id}`, {
                    is_public: !trip.is_public
                  });
                  setTrip(res.data.trip);
                  toast.success(`Trip is now ${res.data.trip.is_public ? 'public' : 'private'}!`);
                } catch (e) {
                  toast.error('Failed to update trip privacy');
                }
              }}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl transition text-sm font-semibold"
            >
              {trip.is_public ? 'Make Private' : 'Make Public'}
            </button>
            <button
              onClick={() => setShowEditModal(true)}
              className="p-2 hover:bg-white/10 rounded-3xl transition text-slate-400 hover:text-white"
              title="Edit Trip"
            >
              <FiEdit2 />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 hover:bg-red-500/10 rounded-3xl transition text-slate-400 hover:text-red-400"
              title="Delete Trip"
            >
              <FiTrash2 />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto mt-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-t-xl font-medium transition ${
                activeTab === tab.id 
                  ? 'bg-slate-900/60 backdrop-blur-md text-brand-400 border-t border-x border-white/10' 
                  : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-900/60 backdrop-blur-md p-6">
        {activeTab === 'itinerary' && <ItineraryBuilder tripId={id as string} />}
        {activeTab === 'budget' && <BudgetDashboard tripId={id as string} />}
        {activeTab === 'packing' && <PackingList tripId={id as string} />}
        {activeTab === 'notes' && <Notes tripId={id as string} />}
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800/60 backdrop-blur-md p-6 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl shadow-indigo-500/20">
            <h2 className="text-2xl font-bold mb-4">Edit Trip</h2>
            
            {trip.cover_image && (
              <div className="w-full h-32 rounded-3xl mb-4 bg-cover bg-center border border-white/10" style={{ backgroundImage: `url(${trip.cover_image})` }}></div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-medium text-slate-300">Title</label>
                  <button 
                    type="button" 
                    onClick={handleGenerateCover}
                    disabled={isGeneratingCover}
                    className="text-xs flex items-center gap-1 text-brand-400 hover:text-brand-300 transition disabled:opacity-50"
                  >
                    <FiImage /> {isGeneratingCover ? 'Generating...' : 'AI Cover'}
                  </button>
                </div>
                <input 
                  type="text" 
                  required
                  className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                  value={editForm.title}
                  onChange={e => setEditForm({...editForm, title: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-300">Description</label>
                <textarea 
                  className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                  value={editForm.description}
                  onChange={e => setEditForm({...editForm, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-300">Start Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                    value={editForm.start_date}
                    onChange={e => setEditForm({...editForm, start_date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-300">End Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                    value={editForm.end_date}
                    onChange={e => setEditForm({...editForm, end_date: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2 rounded-3xl bg-slate-700 hover:bg-slate-600 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 rounded-3xl bg-brand-500 hover:bg-brand-600 transition font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
