import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import type { Task, TaskStatus } from '../types/task.types';

import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  onStatusChange: (
    taskId: string,
    status: TaskStatus,
  ) => void;
  onEdit: (task: Task) => void;
  onOpen: (task: Task) => void;
}

const columns: {
  id: TaskStatus;
  title: string;
}[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'in_review', title: 'In Review' },
  { id: 'done', title: 'Done' },
];

function KanbanBoard({
  tasks,
  onStatusChange,
  onEdit,
  onOpen
}: KanbanBoardProps) {
    const [activeTask, setActiveTask] = useState<Task | null>(null);

    function handleDragStart(event: DragStartEvent) {
    const task = tasks.find(
        (item) => item._id === String(event.active.id),
    );

    setActiveTask(task ?? null);
    }
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor),
  );

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (!over) return;

        const taskId = String(active.id);

        const draggedTask = tasks.find(
            (task) => task._id === taskId,
        );

        const targetTask = tasks.find(
            (task) => task._id === String(over.id),
        );

        const targetColumn = columns.find(
            (column) => column.id === String(over.id),
        );

        // Dropping on a task uses that task's column.
        // Dropping on an empty column uses the column ID.
        const newStatus = targetTask?.status ?? targetColumn?.id;

        if (
            !draggedTask ||
            !newStatus ||
            draggedTask.status === newStatus
        ) {
            return;
        }

        onStatusChange(taskId, newStatus);
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={(event) => {
                handleDragEnd(event);
                setActiveTask(null);
            }}
            onDragCancel={() => setActiveTask(null)}
            >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                {columns.map((column) => {
                const columnTasks = tasks.filter(
                    (task) => task.status === column.id,
                );

                return (
                    <KanbanColumn
                    key={column.id}
                    id={column.id}
                    title={column.title}
                    count={columnTasks.length}
                    >
                    {columnTasks.map((task) => (
                        <TaskCard
                            key={task._id}
                            task={task}
                            onEdit={onEdit}
                            onOpen={onOpen}
                            />
                    ))}
                    </KanbanColumn>
                );
                })}
            </div>

            <DragOverlay>
                {activeTask ? (
                    <div className="rotate-2 cursor-grabbing">
                    <TaskCard task={activeTask} />
                    </div>
                ) : null}
                </DragOverlay>
        </DndContext>
    );
}
export default KanbanBoard;