'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, cn, RISK_CLASSES, CURRENCIES } from '@/lib/utils';
import type { Profile } from '@/lib/types';

interface CreateDealModalProps {
  onClose: () => void;
  onCreate: (data: any) => Promise<void>;
}

export function CreateDealModal({ onClose, onCreate }: CreateDealModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    client_id: '',
    underwriter_id: '',
    inception_date: '',
    renewal_date: '',
    expiry_date: '',
    sum_insured: '',
    premium: '',
    currency: 'KES',
    risk_class: '',
    notes: '',
  });

  // Fetch firm members for client/underwriter dropdowns
  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('firm_id')
            .eq('id', user.id)
            .single();

          if (profile?.firm_id) {
            const { data } = await supabase
              .from('profiles')
              .select('id, firm_id, full_name, email, role, phone, avatar_url, timezone, created_at, updated_at')
              .eq('firm_id', profile.firm_id)
              .in('role', ['client', 'broker', 'underwriter']);
            setProfiles(data || []);
          }
        }
      } catch (err) {
        console.error('Failed to fetch profiles:', err);
      } finally {
        setLoadingProfiles(false);
      }
    };
    fetchProfiles();
  }, []);

  const clients = profiles.filter(p => p.role === 'client');
  const underwriters = profiles.filter(p => p.role === 'underwriter');
  const brokers = profiles.filter(p => p.role === 'broker');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onCreate({
        title: formData.title,
        client_id: formData.client_id || null,
        underwriter_id: formData.underwriter_id || null,
        inception_date: formData.inception_date || null,
        renewal_date: formData.renewal_date || null,
        expiry_date: formData.expiry_date || null,
        sum_insured: formData.sum_insured ? parseFloat(formData.sum_insured) : null,
        premium: formData.premium ? parseFloat(formData.premium) : null,
        currency: formData.currency,
        risk_class: formData.risk_class || null,
        notes: formData.notes || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create deal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur z-10 rounded-t-xl">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Create New Deal</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Basic Information</h3>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Deal Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="e.g., Commercial Property - Nairobi CBD"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                required
                autoFocus
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="client_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Client
                </label>
                <select
                  id="client_id"
                  value={formData.client_id}
                  onChange={(e) => handleChange('client_id', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                  disabled={loadingProfiles}
                >
                  <option value="">Select client (optional)</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                  ))}
                  {loadingProfiles && <option value="" disabled>Loading...</option>}
                </select>
              </div>

              <div>
                <label htmlFor="underwriter_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Underwriter
                </label>
                <select
                  id="underwriter_id"
                  value={formData.underwriter_id}
                  onChange={(e) => handleChange('underwriter_id', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                  disabled={loadingProfiles}
                >
                  <option value="">Select underwriter (optional)</option>
                  {underwriters.map(u => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.email})</option>
                  ))}
                  {loadingProfiles && <option value="" disabled>Loading...</option>}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="risk_class" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Risk Class
              </label>
              <select
                id="risk_class"
                value={formData.risk_class}
                onChange={(e) => handleChange('risk_class', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select risk class (optional)</option>
                {RISK_CLASSES.map(rc => (
                  <option key={rc} value={rc}>{rc}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Key Dates</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="inception_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inception Date
                </label>
                <input
                  id="inception_date"
                  type="date"
                  value={formData.inception_date}
                  onChange={(e) => handleChange('inception_date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="renewal_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Renewal Date
                </label>
                <input
                  id="renewal_date"
                  type="date"
                  value={formData.renewal_date}
                  onChange={(e) => handleChange('renewal_date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="expiry_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Expiry Date
                </label>
                <input
                  id="expiry_date"
                  type="date"
                  value={formData.expiry_date}
                  onChange={(e) => handleChange('expiry_date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Financials */}
          <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Financials</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="sum_insured" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Sum Insured
                </label>
                <input
                  id="sum_insured"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.sum_insured}
                  onChange={(e) => handleChange('sum_insured', e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="premium" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Premium
                </label>
                <input
                  id="premium"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.premium}
                  onChange={(e) => handleChange('premium', e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Currency
                </label>
                <select
                  id="currency"
                  value={formData.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                >
                  {CURRENCIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Notes</h3>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
              placeholder="Internal notes about this deal..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 resize-y"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 rounded-b-xl">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="create-deal-form"
            disabled={submitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Creating...' : 'Create Deal'}
          </button>
        </div>
      </div>
    </div>
  );
}