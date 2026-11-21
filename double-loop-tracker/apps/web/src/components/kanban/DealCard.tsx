'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Deal, DealStatus, STATUS_COLORS } from '@/lib/types';

interface DealCardProps {
  deal: Deal;
  onClick: () => void;
}

export function DealCard({ deal, onClick }: DealCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const clientName = deal.client?.full_name || deal.parties?.find(p => p.role === 'client')?.profile?.full_name || 'Unassigned';
  const underwriterName = deal.underwriter?.full_name || deal.parties?.find(p => p.role === 'underwriter')?.profile?.full_name || 'Unassigned';
  const docCount = deal.documents?.length || 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700
        p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
        ${isDragging ? 'shadow-lg rotate-1 scale-105 z-50' : ''}
      `}
      {...attributes}
      {...listeners}
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }}}
      role="listitem"
      aria-label={`${deal.reference}: ${deal.title}`}
    >
      {/* Reference & Title */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono font-medium text-gray-500 dark:text-gray-400 truncate">
            {deal.reference}
          </p>
          <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate mt-0.5">
            {deal.title}
          </h4>
        </div>
        <span className={`
          px-1.5 py-0.5 text-xs font-medium rounded
          ${STATUS_COLORS[deal.status as DealStatus]}
          flex-shrink-0
        `}>
          {deal.status.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Key Details */}
      <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-300">
        <div className="flex items-center gap-1.5">
          <span className="text-base" aria-hidden="true">👤</span>
          <span className="font-medium text-gray-900 dark:text-gray-100 truncate">{clientName}</span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
          <span className="text-base" aria-hidden="true">🏢</span>
          <span className="truncate">{underwriterName}</span>
        </div>

        {deal.premium && (
          <div className="flex items-center gap-1.5 font-medium text-green-600 dark:text-green-400">
            <span className="text-base" aria-hidden="true">💰</span>
            <span>{formatCurrency(deal.premium, deal.currency)}</span>
          </div>
        )}

        {deal.renewal_date && (
          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
            <span className="text-base" aria-hidden="true">🔄</span>
            <span>Renews: {formatDate(deal.renewal_date)}</span>
          </div>
        )}

        {/* Document indicator */}
        <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500 pt-1 border-t border-gray-100 dark:border-gray-700">
          <span className="text-base" aria-hidden="true">📄</span>
          <span className="text-xs">{docCount} document{docCount !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Drag handle - only visible on hover or when dragging */}
      <div
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-gray-500 dark:hover:text-gray-400"
        aria-label="Drag to reorder"
        {...attributes}
      >
        ⋮⋮
      </div>
    </div>
  );
}