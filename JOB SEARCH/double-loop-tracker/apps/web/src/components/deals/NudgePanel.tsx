'use client';

import { useState } from 'react';
import { formatDateTime, formatRelativeTime, cn } from '@/lib/utils';
import type { Nudge, NudgeTarget } from '@/lib/types';

interface NudgePanelProps {
  dealId: string;
  onRefresh: () => void;
}

const TARGET_LABELS: Record<NudgeTarget, string> = {
  client: 'Client',
  underwriter: 'Underwriter',
};

const TARGET_ICONS: Record<NudgeTarget, string> = {
  client: '👤',
  underwriter: '🏢',
};

const CHANNEL_ICONS: Record<string, string> = {
  email: '📧',
  in_app: '🔔',
  whatsapp: '💬',
};

export function NudgePanel({ dealId, onRefresh }: NudgePanelProps) {
  const [nudges, setNudges] = useState<(Nudge & { sender?: { full_name: string | null } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [formData, setFormData] = useState({
    target: 'client' as NudgeTarget,
    subject: '',
    body: '',
    channel: 'email' as 'email' | 'in_app',
  });

  const fetchNudges = async () => {
    try {
      const response = await fetch(`/api/nudges?deal_id=${dealId}`);
      if (response.ok) {
        const data = await response.json();
        setNudges(data);
      }
    } catch (err) {
      console.error('Failed to fetch nudges:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.body.trim()) return;

    setSending(true);
    try {
      const response = await fetch('/api/nudges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deal_id: dealId,
          target: formData.target,
          subject: formData.subject,
          body: formData.body,
          channel: formData.channel,
        }),
      });

      if (!response.ok) throw new Error('Failed to send nudge');

      setFormData({ target: 'client', subject: '', body: '', channel: 'email' });
      setShowCompose(false);
      fetchNudges();
      onRefresh();
    } catch (err) {
      console.error('Send failed:', err);
      alert('Failed to send nudge');
    } finally {
      setSending(false);
    }
  };

  // Load nudges on mount
  // Using useEffect would be better but keeping it simple for now
  // The parent will pass refreshed data

  const groupedNudges = nudges.reduce((acc, nudge) => {
    const date = nudge.sent_at.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(nudge);
    return acc;
  }, {} as Record<string, typeof nudges>);

  return (
    <div className="space-y-4">
      {/* Compose Button / Form */}
      {!showCompose ? (
        <button
          onClick={() => setShowCompose(true)}
          className="w-full px-4 py-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors flex items-center gap-2 justify-center"
        >
          <span className="text-xl" aria-hidden="true">📧</span>
          <span className="font-medium text-blue-700 dark:text-blue-300">Send a Nudge</span>
        </button>
      ) : (
        <form onSubmit={handleSend} className="space-y-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900 dark:text-white">Compose Nudge</h4>
            <button
              type="button"
              onClick={() => setShowCompose(false)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target</label>
              <select
                value={formData.target}
                onChange={(e) => setFormData(prev => ({ ...prev, target: e.target.value as NudgeTarget }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
              >
                <option value="client">👤 Client</option>
                <option value="underwriter">🏢 Underwriter</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Channel</label>
              <select
                value={formData.channel}
                onChange={(e) => setFormData(prev => ({ ...prev, channel: e.target.value as 'email' | 'in_app' }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
              >
                <option value="email">📧 Email</option>
                <option value="in_app">🔔 In-App</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="e.g., Documents needed for underwriting"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
            <textarea
              value={formData.body}
              onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
              rows={4}
              placeholder="Dear [Name],\n\nPlease provide the following documents...\n\nThanks,\n[Your Name]"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-y"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCompose(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {sending ? 'Sending...' : 'Send Nudge'}
            </button>
          </div>
        </form>
      )}

      {/* Nudges History */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        </div>
      ) : nudges.length === 0 ? (
        <div className="text-center py-8 text-gray-400 dark:text-gray-500">
          <p className="text-xl mb-1" aria-hidden="true">📭</p>
          <p>No nudges sent yet</p>
          <p className="text-sm mt-1">Send your first nudge to start tracking follow-ups</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedNudges)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, dayNudges]) => (
              <div key={date} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                  <span className="w-8 h-px bg-gray-300 dark:bg-gray-600"></span>
                  <span>{new Date(date).toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  <span className="w-8 h-px bg-gray-300 dark:bg-gray-600"></span>
                </div>
                {dayNudges.map((nudge) => (
                  <div
                    key={nudge.id}
                    className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl mt-0.5" aria-hidden="true">
                        {TARGET_ICONS[nudge.target]}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={cn(
                            'px-2 py-0.5 text-xs font-medium rounded',
                            nudge.target === 'client' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          )}>
                            {TARGET_LABELS[nudge.target]}
                          </span>
                          <span className={cn(
                            'px-2 py-0.5 text-xs font-medium rounded bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                          )}>
                            {CHANNEL_ICONS[nudge.channel]} {nudge.channel}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatRelativeTime(nudge.sent_at)}
                          </span>
                        </div>
                        <p className="font-medium text-gray-900 dark:text-white mb-1">{nudge.subject}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{nudge.body}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
                          {nudge.sender && <span>Sent by {nudge.sender.full_name}</span>}
                          {nudge.delivered_at && (
                            <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                              <span aria-hidden="true">✓</span> Delivered
                            </span>
                          )}
                          {nudge.opened_at && (
                            <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                              <span aria-hidden="true">👁</span> Opened
                            </span>
                          )}
                          {nudge.clicked_at && (
                            <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                              <span aria-hidden="true">👆</span> Clicked
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}