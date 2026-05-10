'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import toast from 'react-hot-toast';

export default function BudgetDashboard({ tripId }: { tripId: string }) {
  const [budget, setBudget] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    hotel_cost: 0,
    transport_cost: 0,
    activity_cost: 0,
    food_cost: 0,
    shopping_cost: 0
  });

  const fetchBudget = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/budget/${tripId}`);
      if (res.data.budget) {
        setBudget(res.data.budget);
        setEditForm({
          hotel_cost: Number(res.data.budget.hotel_cost),
          transport_cost: Number(res.data.budget.transport_cost),
          activity_cost: Number(res.data.budget.activity_cost),
          food_cost: Number(res.data.budget.food_cost),
          shopping_cost: Number(res.data.budget.shopping_cost || 0)
        });
      }
    } catch (e) {
      toast.error('Failed to load budget');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudget();
  }, [tripId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/budget`, {
        trip_id: tripId,
        ...editForm
      });
      setBudget(res.data.budget);
      setIsEditing(false);
      toast.success('Budget updated');
    } catch (e) {
      toast.error('Failed to update budget');
    }
  };

  if (loading) return <div>Loading budget...</div>;
  if (!budget) return <div>No budget data found for this trip.</div>;

  const data = [
    { name: 'Hotel', value: Number(budget.hotel_cost), color: '#8b5cf6' }, // violet-500
    { name: 'Transport', value: Number(budget.transport_cost), color: '#ec4899' }, // pink-500
    { name: 'Activities', value: Number(budget.activity_cost), color: '#3b82f6' }, // blue-500
    { name: 'Food', value: Number(budget.food_cost), color: '#10b981' }, // emerald-500
    { name: 'Shopping', value: Number(budget.shopping_cost || 0), color: '#f59e0b' }, // amber-500
  ].filter(item => item.value > 0);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Chart Section */}
      <div className="glass p-6 rounded-3xl border border-white/10 shadow-2xl shadow-indigo-500/20 flex flex-col items-center justify-center min-h-[400px]">
        <h3 className="text-xl font-bold mb-4 w-full text-left">Budget Breakdown</h3>
        {total === 0 ? (
          <div className="text-slate-500 my-auto">No expenses recorded yet.</div>
        ) : (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `₹${value.toFixed(2)}`}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.75rem' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-4 text-center">
          <span className="text-slate-400">Total Spent:</span>
          <span className="text-3xl font-bold ml-2 text-white">₹{total.toFixed(2)}</span>
        </div>
      </div>

      {/* Editor Section */}
      <div className="glass p-6 rounded-3xl border border-white/10 shadow-2xl shadow-indigo-500/20">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Manage Expenses</h3>
          {!isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="text-sm px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              Edit
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">Hotel / Lodging (₹)</label>
              <input type="number" step="0.01" min="0" value={editForm.hotel_cost} onChange={e => setEditForm({...editForm, hotel_cost: Number(e.target.value)})} className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">Transportation (₹)</label>
              <input type="number" step="0.01" min="0" value={editForm.transport_cost} onChange={e => setEditForm({...editForm, transport_cost: Number(e.target.value)})} className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">Activities / Tours (₹)</label>
              <input type="number" step="0.01" min="0" value={editForm.activity_cost} onChange={e => setEditForm({...editForm, activity_cost: Number(e.target.value)})} className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">Food / Dining (₹)</label>
              <input type="number" step="0.01" min="0" value={editForm.food_cost} onChange={e => setEditForm({...editForm, food_cost: Number(e.target.value)})} className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">Shopping (₹)</label>
              <input type="number" step="0.01" min="0" value={editForm.shopping_cost} onChange={e => setEditForm({...editForm, shopping_cost: Number(e.target.value)})} className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-3xl px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => { setIsEditing(false); fetchBudget(); }} className="flex-1 py-2 rounded-3xl bg-slate-700 hover:bg-slate-600 transition">Cancel</button>
              <button type="submit" className="flex-1 py-2 rounded-3xl bg-brand-500 hover:bg-brand-600 transition font-semibold">Save Budget</button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-slate-900/50 rounded-3xl border border-white/5">
              <span className="text-slate-300">Hotel / Lodging</span>
              <span className="font-semibold text-violet-400">₹{Number(budget.hotel_cost).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-900/50 rounded-3xl border border-white/5">
              <span className="text-slate-300">Transportation</span>
              <span className="font-semibold text-pink-400">₹{Number(budget.transport_cost).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-900/50 rounded-3xl border border-white/5">
              <span className="text-slate-300">Activities / Tours</span>
              <span className="font-semibold text-blue-400">₹{Number(budget.activity_cost).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-900/50 rounded-3xl border border-white/5">
              <span className="text-slate-300">Food / Dining</span>
              <span className="font-semibold text-emerald-400">₹{Number(budget.food_cost).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-900/50 rounded-3xl border border-white/5">
              <span className="text-slate-300">Shopping</span>
              <span className="font-semibold text-amber-400">₹{Number(budget.shopping_cost || 0).toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
