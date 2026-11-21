'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, formatDateTime, getInitials, cn } from '@/lib/utils';
import { Deal, DealStatus, Document, DocumentCategory, PartyRole, STATUS_COLORS, DOCUMENT_CATEGORY_LABELS, ROLE_LABELS } from '@/lib/types';
import { DocumentUpload } from './DocumentUpload';
import { NudgePanel } from './NudgePanel';

interface DealModalProps {
  deal: Deal;
  onClose: () => void;
  onUpdate: () => void;
}

const STATUS_OPTIONS: { value: DealStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'requested', label: 'Requested' },
  { value: 'received', label: 'Received' },
  { value: 'with_underwriter', label: 'With Underwriter' },
  { value: 'approved', label: 'Approved' },
  { value: 'referred', label: 'Referred' },
  { value: 'declined', label: 'Declined' },
  { value: 'closed', label: 'Closed' },
];

export function DealModal({ deal, onClose, onUpdate }: DealModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'documents' | 'nudges' | 'parties'>('details');
  const [status, setStatus] = useState<DealStatus>(deal.status);
  const [notes, setNotes] = useState(deal.notes || '');
  const [saving, setSaving] = useState(false);
  const [documents, setDocuments] = useState<Document[]>(deal.documents || []);
  const supabase = createClient();

  // Fetch documents on mount
  useEffect(() => {
    fetchDocuments();
  }, [deal.id]);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`/api/documents?deal_id=${deal.id}`);
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    }
  };

  const handleStatusChange = async (newStatus: DealStatus) => {
    setSaving(true);
    try {
      const response = await fetch(`/api/deals/${deal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update status');
      setStatus(newStatus);
      onUpdate();
    } catch (err) {
      console.error('Status update failed:', err);
      setStatus(deal.status); // Revert
    } finally {
      setSaving(false);
    }
  };

  const handleNotesSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/deals/${deal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      if (!response.ok) throw new Error('Failed to save notes');
      onUpdate();
    } catch (err) {
      console.error('Notes save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDocumentUpload = async () => {
    fetchDocuments();
    onUpdate();
  };

  const handleDocumentDelete = async (docId: string) => {
    try {
      const response = await fetch(`/api/documents?id=${docId}&deal_id=${deal.id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete document');
      fetchDocuments();
      onUpdate();
    } catch (err) {
      console.error('Document delete failed:', err);
    }
  };

  const clientName = deal.client?.full_name || deal.parties?.find(p => p.role === 'client')?.profile?.full_name || 'Unassigned';
  const underwriterName = deal.underwriter?.full_name || deal.parties?.find(p => p.role === 'underwriter')?.profile?.full_name || 'Unassigned';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur z-10 rounded-t-xl">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono text-gray-500 dark:text-gray-400">{deal.reference}</span>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{deal.title}</h2>
              <span className={cn(
                'px-2 py-0.5 text-xs font-medium rounded',
                STATUS_COLORS[status]
              )}>
                {status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {deal.risk_class || 'Unclassified'} • {formatCurrency(deal.premium || 0, deal.currency)} • Renewal: {deal.renewal_date ? formatDate(deal.renewal_date) : 'Not set'}
            </p>
          </div>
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

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 px-4 overflow-x-auto">
          {[
            { id: 'details', label: 'Details', icon: '📋' },
            { id: 'documents', label: 'Documents', icon: '📄', count: documents.length },
            { id: 'nudges', label: 'Nudges', icon: '📧' },
            { id: 'parties', label: 'Parties', icon: '👥' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap',
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <span aria-hidden="true">{tab.icon}</span>
              {tab.label}
              {tab.count !== undefined && (
                <span className={cn(
                  'px-1.5 py-0.5 text-xs rounded-full',
                  activeTab === tab.id ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                )}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Client</h3>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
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
                      {deal.client?.phone && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">{deal.client.phone}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Underwriter</h3>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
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

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Key Dates</h3>
                  <div className="space-y-2">
                    {deal.inception_date && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Inception</span>
                        <span className="font-medium">{formatDate(deal.inception_date)}</span>
                      </div>
                    )}
                    {deal.renewal_date && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Renewal</span>
                        <span className="font-medium text-amber-600 dark:text-amber-400">{formatDate(deal.renewal_date)}</span>
                      </div>
                    )}
                    {deal.expiry_date && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Expiry</span>
                        <span className="font-medium">{formatDate(deal.expiry_date)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Financials</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Sum Insured</span>
                      <span className="font-medium">{deal.sum_insured ? formatCurrency(deal.sum_insured, deal.currency) : 'Not set'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Premium</span>
                      <span className="font-medium text-green-600 dark:text-green-400">{deal.premium ? formatCurrency(deal.premium, deal.currency) : 'Not set'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Currency</span>
                      <span className="font-medium">{deal.currency}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Status</h3>
                  <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value as DealStatus)}
                    disabled={saving}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Risk Class</h3>
                  <input
                    type="text"
                    value={deal.risk_class || ''}
                    onChange={(e) => {
                      // TODO: implement update
                    }}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Property, Motor, Liability"
                  />
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Notes</h3>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 resize-y"
                    placeholder="Internal notes..."
                  />
                  <button
                    onClick={handleNotesSave}
                    disabled={saving}
                    className="mt-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {saving ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Audit Trail</h3>
                  <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex justify-between">
                      <span>Created</span>
                      <span className="font-mono">{formatDateTime(deal.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Updated</span>
                      <span className="font-mono">{formatDateTime(deal.updated_at)}</span>
                    </div>
                    {deal.closed_at && (
                      <div className="flex justify-between">
                        <span>Closed</span>
                        <span className="font-mono">{formatDateTime(deal.closed_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <DocumentUpload
              dealId={deal.id}
              documents={documents}
              onUpload={handleDocumentUpload}
              onDelete={handleDocumentDelete}
            />
          )}

          {/* Nudges Tab */}
          {activeTab === 'nudges' && (
            <NudgePanel dealId={deal.id} onRefresh={onUpdate} />
          )}

          {/* Parties Tab */}
          {activeTab === 'parties' && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Deal Parties</h3>
              <div className="space-y-2">
                {deal.parties?.map((party) => (
                  <div key={party.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                        {getInitials(party.profile?.full_name)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{party.profile?.full_name || 'Unknown'}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {ROLE_LABELS[party.role]} {party.is_primary ? '(Primary)' : ''}
                      </p>
                    </div>
                    {party.email_override && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">{party.email_override}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}