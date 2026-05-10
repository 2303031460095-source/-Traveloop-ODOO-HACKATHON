'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PackingList({ tripId }: { tripId: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState({ item_name: '', category: 'general' });

  const fetchItems = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/packing/${tripId}`);
      setItems(res.data.items);
    } catch (e) {
      toast.error('Failed to load packing list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [tripId]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.item_name) return;
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/packing`, {
        trip_id: tripId,
        item_name: newItem.item_name,
        category: newItem.category
      });
      setNewItem({ item_name: '', category: 'general' });
      fetchItems();
      toast.success('Item added');
    } catch (e) {
      toast.error('Failed to add item');
    }
  };

  const togglePacked = async (id: string, currentStatus: boolean) => {
    try {
      await axios.put(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/packing/${id}`, {
        packed: !currentStatus
      });
      fetchItems();
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/packing/${id}`);
      fetchItems();
      toast.success('Item removed');
    } catch (e) {
      toast.error('Failed to remove item');
    }
  };

  if (loading) return <div>Loading packing list...</div>;

  const categories = ['general', 'clothing', 'toiletries', 'electronics', 'documents'];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="glass p-6 rounded-3xl border border-white/10 shadow-2xl shadow-indigo-500/20 mb-8">
        <h3 className="text-xl font-bold mb-4">Add Item</h3>
        <form onSubmit={handleAddItem} className="flex flex-col md:flex-row gap-4">
          <input 
            type="text"
            placeholder="Item name (e.g. Passport)"
            required
            value={newItem.item_name}
            onChange={e => setNewItem({...newItem, item_name: e.target.value})}
            className="flex-1 bg-slate-800/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
          />
          <select 
            value={newItem.category}
            onChange={e => setNewItem({...newItem, category: e.target.value})}
            className="bg-slate-800/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none capitalize"
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <button type="submit" className="px-6 py-2 bg-brand-500 hover:bg-brand-600 rounded-3xl font-semibold transition flex items-center justify-center gap-2">
            <FiPlus /> Add
          </button>
        </form>
      </div>

      <div className="space-y-6">
        {categories.map(category => {
          const categoryItems = items.filter(item => item.category === category);
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="bg-slate-800/50 p-6 rounded-3xl border border-white/5">
              <h4 className="text-lg font-bold capitalize mb-4 text-brand-300 border-b border-white/10 pb-2">{category}</h4>
              <div className="space-y-2">
                {categoryItems.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-slate-900/60 backdrop-blur-md rounded-3xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => togglePacked(item.id, item.packed)}
                        className={`w-6 h-6 rounded-md flex items-center justify-center transition border ${
                          item.packed 
                            ? 'bg-brand-500 border-brand-500 text-white' 
                            : 'bg-transparent border-slate-600 text-transparent hover:border-brand-500'
                        }`}
                      >
                        <FiCheck size={14} />
                      </button>
                      <span className={`${item.packed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {item.item_name}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="text-slate-500 hover:text-red-400 transition"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="text-center py-12 text-slate-400 glass rounded-3xl border border-white/5">
            Your packing list is empty.
          </div>
        )}
      </div>
    </div>
  );
}
