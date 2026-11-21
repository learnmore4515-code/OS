'use client';

import { useState, useCallback } from 'react';
import {
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
  UniqueIdentifier,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { DndContext, closestCorners } from '@dnd-kit/core';
import { KanbanColumn } from './KanbanColumn';
import { Deal, DealStatus, KANBAN_COLUMNS } from '@/lib/types';

interface KanbanBoardProps {
  deals: Deal[];
  onStatusChange: (dealId: string, newStatus: DealStatus) => void;
  onDealClick: (deal: Deal) => void;
}

export function KanbanBoard({ deals, onStatusChange, onDealClick }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [columnOrder] = useState(KANBAN_COLUMNS.map(c => c.id));

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;

    const dealId = active.id as string;
    const newStatus = over.id as DealStatus;

    // Only allow drops onto column containers (not onto other cards)
    if (columnOrder.includes(newStatus)) {
      onStatusChange(dealId, newStatus);
    }
  }, [columnOrder, onStatusChange]);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    // Only allow dropping on columns, not on cards
    if (event.over && !columnOrder.includes(event.over.id as DealStatus)) {
      // Find the closest column ancestor
      // This is handled by the column wrapper
    }
  }, [columnOrder]);

  // Group deals by status
  const dealsByStatus = columnOrder.reduce((acc, status) => {
    acc[status] = deals.filter(d => d.status === status);
    return acc;
  }, {} as Record<DealStatus, Deal[]>);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <SortableContext
        items={columnOrder}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-200px)]">
          {columnOrder.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              deals={dealsByStatus[status] || []}
              onDealClick={onDealClick}
              isActive={activeId === status}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}