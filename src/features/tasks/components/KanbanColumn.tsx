
import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';
import type { TaskStatus } from '../types/task.types';

interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  count: number;
  children: ReactNode;
}

function KanbanColumn({
  id,
  title,
  count,
  children,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[350px] rounded-2xl border p-3 transition ${
        isOver
          ? 'border-indigo-400 bg-indigo-50'
          : 'border-slate-200 bg-slate-50'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">
          {title}
        </h3>

        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-500">
          {count}
        </span>
      </div>

      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

export default KanbanColumn;
