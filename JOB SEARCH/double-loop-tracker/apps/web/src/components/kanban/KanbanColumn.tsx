'use client';

import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { DealCard } from './DealCard';
import { Deal, DealStatus, STATUS_COLORS } from '@/lib/types';

interface KanbanColumnProps {
  status: DealStatus;
  deals: Deal[];
  onDealClick: (deal: Deal) => void;
  isActive?: boolean;
}

const STATUS_ICONS: Record<DealStatus, string> = {
  draft: '📝',
  requested: '📤',
  received: '📥',
  with_underwriter: '🔄',
  approved: '✅',
  referred: '🔀',
  declined: '❌',
  closed: '📦',
};

export function KanbanColumn({ status, deals, onDealClick, isActive }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`
        flex flex-col min-w-[280px] max-w-[320px] flex-shrink-0
        bg-white dark:bg-gray-900 rounded-xl border
        ${isOver ? 'ring-2 ring-blue-500' : 'border-gray-200 dark:border-gray-700'}
        ${isActive ? 'ring-2 ring-amber-500' : ''}
        transition-all duration-200
      `}
      role="list"
      aria-label={`${status} (${deals.length})`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-10 rounded-t-xl">
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden="true">{STATUS_ICONS[status]}</span>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 capitalize">
            {status.replace(/_/g, ' ')}
          </h3>
          <span className={`
            px-2 py-0.5 text-xs font-medium rounded-full
            ${STATUS_COLORS[status]}
          `}>
            {deals.length}
          </span>
        </div>
      </div>

      {/* Cards List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[400px]" role="list">
        {deals.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 py-12">
            <div className="text-4xl mb-2" aria-hidden="true">📭</div>
            <p className="text-sm">No deals in this stage</p>
            <p className="text-xs mt-1">Drag deals here to move them</p>
          </div>
        ) : (
          deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} onClick={() => onDealClick(deal)} />
          ))
        )}
      </div>
    </div>
  );
}