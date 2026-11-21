'use client';

import { useState, useEffect, useCallback } from 'react';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { DealModal } from '@/components/deals/DealModal';
import { CreateDealModal } from '@/components/deals/CreateDealModal';
import { createClient } from '@/lib/supabase/client';
import type { Deal, DealStatus } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<DealStatus | 'all'>('all');
  const supabase = createClient();

  const fetchDeals = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/deals${statusFilter !== 'all' ? `?status=${statusFilter}` : ''}`);
      if (!response.ok) throw new Error('Failed to fetch deals');
      const data = await response.json();
      setDeals(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load deals');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('deals-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'deals' },
        () => fetchDeals()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchDeals, supabase]);

  const handleStatusChange = async (dealId: string, newStatus: DealStatus) => {
    try {
      const response = await fetch(`/api/deals/${dealId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update status');
      fetchDeals();
    } catch (err) {
      console.error('Status update failed:', err);
      // Revert optimistic update
      fetchDeals();
    }
  };

  const handleDealClick = (deal: Deal) => {
    setSelectedDeal(deal);
  };

  const handleCreateDeal = async (data: any) => {
    try {
      const response = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create deal');
      setShowCreateModal(false);
      fetchDeals();
    } catch (err) {
      console.error('Create deal failed:', err);
      throw err;
    }
  };

  const stats = {
    total: deals.length,
    active: deals.filter(d => !['closed', 'declined'].includes(d.status)).length,
    approved: deals.filter(d => d.status === 'approved').length,
    premium: deals.reduce((sum, d) => sum + (d.premium || 0), 0),
  };

  if (loading && deals.length === 0) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pipeline</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage your double-loop workflow from request to binding
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="requested">Requested</option>
            <option value="received">Received</option>
            <option value="with_underwriter">With Underwriter</option>
            <option value="approved">Approved</option>
            <option value="referred">Referred</option>
            <option value="declined">Declined</option>
            <option value="closed">Closed</option>
          </select>

          {/* Stats Summary */}
          <div className="hidden sm:flex gap-6 text-sm">
            <div className="text-gray-500 dark:text-gray-400">
              Total: <span className="font-medium text-gray-900 dark:text-white">{stats.total}</span>
            </div>
            <div className="text-green-600 dark:text-green-400">
              Active: <span className="font-medium">{stats.active}</span>
            </div>
            <div className="text-blue-600 dark:text-blue-400">
              Approved: <span className="font-medium">{stats.approved}</span>
            </div>
            <div className="text-amber-600 dark:text-amber-400">
              Premium: <span className="font-medium">{formatCurrency(stats.premium)}</span>
            </div>
          </div>

          {/* Create Deal Button */}
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Deal
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={fetchDeals} className="text-sm underline hover:no-underline">Retry</button>
          </div>
        )}
        <KanbanBoard
          deals={deals}
          onStatusChange={handleStatusChange}
          onDealClick={handleDealClick}
        />
      </div>

      {/* Empty State */}
      {deals.length === 0 && !loading && !error && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4" aria-hidden="true">🔄</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No deals yet</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Create your first deal to start tracking the double-loop workflow from client request to underwriter binding.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Create First Deal
          </button>
        </div>
      )}

      {/* Modals */}
      {selectedDeal && (
        <DealModal
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
          onUpdate={fetchDeals}
        />
      )}

      {showCreateModal && (
        <CreateDealModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateDeal}
        />
      )}
    </div>
  );
}