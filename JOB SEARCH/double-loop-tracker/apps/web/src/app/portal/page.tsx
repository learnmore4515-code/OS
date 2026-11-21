'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, formatDateTime, formatRelativeTime, getInitials, cn } from '@/lib/utils';
import { Deal, DealStatus, Document, DocumentCategory, PartyRole, STATUS_COLORS, DOCUMENT_CATEGORY_LABELS, ROLE_LABELS } from '@/lib/types';
import { DocumentUpload } from '@/components/deals/DocumentUpload';

export default function PortalPage() {
  const [deal, setDeal] = useState<Deal | null>(null);
  const [partyRole, setPartyRole] = useState<PartyRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'documents'>('overview');
  const supabase = createClient();

  useEffect(() => {
    const loadPortalData = async () => {
      const portalToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('portal_token='))
        ?.split('=')[1];

      if (!portalToken) {
        setError('No portal token found. Please use your secure link.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/portal/access');
        if (!response.ok) {
          throw new Error('Invalid or expired portal link');
        }
        const data = await response.json();
        setDeal(data.deal);
        setPartyRole(data.partyRole);
        setDocuments(data.documents || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load portal');
      } finally {
        setLoading(false);
      }
    };

    loadPortalData();
  }, []);

  const handleDocumentUpload = () => {
    // Refresh documents after upload
    const portalToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('portal_token='))
      ?.split('=')[1];

    if (portalToken) {
      fetch('/api/portal/access', {
        headers: { 'Cookie': `portal_token=${portalToken}` },
      })
        .then(res => res.json())
        .then(data => setDocuments(data.documents || []))
        .catch(console.error);
    }
  };

  const handleDocumentDelete = async (docId: string) => {
    const portalToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('portal_token='))
      ?.split('=')[1];

    if (!portalToken) return;

    try {
      await fetch(`/api/documents?id=${docId}&deal_id=${deal?.id}`, {
        method: 'DELETE',
        headers: { 'Cookie': `portal_token=${portalToken}` },
      });
      handleDocumentUpload();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 text-center">
          <div className="text-4xl mb-4" aria-hidden="true">🔒</div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error || 'Invalid portal link'}</p>
          <a
            href="/portal/access"
            className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Try Another Token
          </a>
        </div>
      </div>
    );
  }

  const clientName = deal.client?.full_name || deal.parties?.find(p => p.role === 'client')?.profile?.full_name || 'Client';
  const underwriterName = deal.underwriter?.full_name || deal.parties?.find(p => p.role === 'underwriter')?.profile?.full_name || 'Underwriter';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <a href="/" className="flex items-center gap-2">
                <span className="text-2xl" aria-hidden="true">🔄</span>
                <span className="font-bold text-xl text-gray-900 dark:text-white">DoubleLoop</span>
              </a>
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                Portal: {ROLE_LABELS[partyRole!]}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">{deal.reference}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Deal Header */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-mono text-gray-500 dark:text-gray-400">{deal.reference}</span>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{deal.title}</h1>
                <span className={cn(
                  'px-3 py-1 text-sm font-medium rounded-full',
                  STATUS_COLORS[deal.status as DealStatus]
                )}>
                  {deal.status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-gray-500 dark:text-gray-400">
                {deal.risk_class || 'Unclassified'} • {formatCurrency(deal.premium || 0, deal.currency)}
                {deal.renewal_date && ` • Renewal: ${formatDate(deal.renewal_date)}`}
              </p>
            </div>
          </div>

          {/* Parties */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Client</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    {getInitials(clientName)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{clientName}</p>
                  {deal.client?.email && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">{deal.client.email}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Underwriter</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">
                    {getInitials(underwriterName)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{underwriterName}</p>
                  {deal.underwriter?.email && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">{deal.underwriter.email}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={cn(
              'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={cn(
              'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === 'documents'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            Documents <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded text-gray-600 dark:text-gray-400">{documents.length}</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Dates */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Key Dates</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {deal.inception_date && (
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Inception</p>
                    <p className="font-medium text-gray-900 dark:text-white">{formatDate(deal.inception_date)}</p>
                  </div>
                )}
                {deal.renewal_date && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <p className="text-sm text-amber-700 dark:text-amber-300 mb-1">Renewal Due</p>
                    <p className="font-medium text-amber-900 dark:text-amber-100">{formatDate(deal.renewal_date)}</p>
                  </div>
                )}
                {deal.expiry_date && (
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Expiry</p>
                    <p className="font-medium text-gray-900 dark:text-white">{formatDate(deal.expiry_date)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Financial Summary</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Sum Insured</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {deal.sum_insured ? formatCurrency(deal.sum_insured, deal.currency) : 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Premium</p>
                  <p className="font-medium text-green-600 dark:text-green-400">
                    {deal.premium ? formatCurrency(deal.premium, deal.currency) : 'Not set'}
                  </p>
                </div>
              </div>
            </div>

            {/* Status History */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Status History</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Deal Created</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{formatDateTime(deal.created_at)}</p>
                  </div>
                </div>
                {deal.updated_at !== deal.created_at && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Last Updated</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{formatDateTime(deal.updated_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <DocumentUpload
            dealId={deal.id}
            documents={documents}
            onUpload={handleDocumentUpload}
            onDelete={handleDocumentDelete}
          />
        )}
      </main>
    </div>
  );
}