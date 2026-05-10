'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Notes({ tripId }: { tripId: string }) {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notes/${tripId}`);
      setNotes(res.data.notes);
    } catch (e) {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [tripId]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notes`, {
        trip_id: tripId,
        content: newNote
      });
      setNewNote('');
      fetchNotes();
      toast.success('Note added');
    } catch (e) {
      toast.error('Failed to add note');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notes/${id}`);
      fetchNotes();
      toast.success('Note deleted');
    } catch (e) {
      toast.error('Failed to delete note');
    }
  };

  if (loading) return <div>Loading notes...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="glass p-6 rounded-3xl border border-white/10 shadow-2xl shadow-indigo-500/20">
        <h3 className="text-xl font-bold mb-4">Add a Journal Entry / Note</h3>
        <form onSubmit={handleAddNote} className="flex flex-col gap-4">
          <textarea 
            placeholder="Write your thoughts, flight confirmation numbers, or journal entries here..."
            required
            rows={4}
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
            className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl p-4 focus:ring-2 focus:ring-brand-500 outline-none resize-none"
          />
          <button type="submit" className="self-end px-6 py-2 bg-brand-500 hover:bg-brand-600 rounded-3xl font-semibold transition flex items-center gap-2">
            <FiPlus /> Save Note
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {notes.map(note => (
          <div key={note.id} className="bg-slate-800/60 backdrop-blur-md p-6 rounded-3xl border border-white/5 relative group">
            <button 
              onClick={() => handleDelete(note.id)}
              className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
            >
              <FiTrash2 />
            </button>
            <p className="text-slate-300 whitespace-pre-wrap pr-6">{note.content}</p>
            <div className="text-xs text-slate-500 mt-4">
              {new Date(note.created_at).toLocaleString()}
            </div>
          </div>
        ))}
        {notes.length === 0 && (
          <div className="col-span-1 md:col-span-2 text-center py-12 text-slate-400 glass rounded-3xl border border-white/5">
            No notes yet. Start writing!
          </div>
        )}
      </div>
    </div>
  );
}
