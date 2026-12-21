
import { useState } from 'react';
import {   X,
  Activity,
  MessageSquare,
  Paperclip,
  ListChecks, } from 'lucide-react';
import type { Task } from '../types/task.types';
import TaskActivityTimeline from './TaskActivityTimeline';
import TaskCommentsSection from './TaskCommentsSection';
import { useAuth } from '../../auth/context/UseAuth';
import type { TeamMember } from '../../team/types/team.types';
import TaskAttachments from '../attachments/components/TaskAttachments';
import SubtasksSection from '../subtasks/components/SubtasksSection';

interface TaskDetailsDrawerProps {
  task: Task | null;
  organizationId: string;
  onClose: () => void;
  teamMembers: TeamMember[];
  initialTab?: DrawerTab;
  targetCommentId?: string | null;
}

type DrawerTab =
  | 'activity'
  | 'comments'
  | 'attachments'
  | 'subtasks';

function TaskDetailsDrawer({
  task,
  organizationId,
  onClose,
  teamMembers,
  initialTab = 'activity',
  targetCommentId = null,
}: TaskDetailsDrawerProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DrawerTab>(initialTab);

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/40"
        onClick={onClose}
      />

      {/* Drawer */}
        <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Fixed Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600">
              {task.taskNumber || 'TASK'}
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Task details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close task details"
          >
            <X size={20} />
          </button>
        </div>

        {/* Fixed Task Information */}
        <div className="shrink-0 border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-bold text-slate-900">
            {task.title}
        </h3>

        <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-slate-500 line-clamp-2">
            {task.description || 'No description provided.'}
        </p>

        {Array.isArray(task.labelIds) && task.labelIds.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
            {task.labelIds.map((label) => {
            if (typeof label === 'string') return null;

            return (
                <span
                key={label._id}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                style={{
                    backgroundColor: `${label.color}18`,
                    color: label.color,
                    border: `1px solid ${label.color}40`,
                }}
                >
                <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: label.color }}
                />
                {label.name}
                </span>
            );
            })}
        </div>
        )}

        <div className="mt-4">
            <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Task information
            </h4>
            </div>

            <div className="grid grid-cols-3 gap-x-5 gap-y-3">
            <div>
                <p className="text-xs text-slate-400">Status</p>
                <span className="mt-1 inline-block rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold capitalize text-blue-700">
                {task.status.replace('_', ' ')}
                </span>
            </div>

            <div>
                <p className="text-xs text-slate-400">Priority</p>
                <span className="mt-1 inline-block rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold capitalize text-amber-700">
                {task.priority}
                </span>
            </div>

            <div>
                <p className="text-xs text-slate-400">Project</p>
                <p className="mt-1 truncate text-sm font-medium text-slate-700">
                {typeof task.projectId === 'object'
                    ? task.projectId.name
                    : 'Project'}
                </p>
            </div>

            <div>
                <p className="text-xs text-slate-400">Assignee</p>
                <p className="mt-1 truncate text-sm font-medium text-slate-700">
                {task.assigneeId &&
                typeof task.assigneeId !== 'string'
                    ? task.assigneeId.fullName
                    : 'Unassigned'}
                </p>
            </div>

            <div>
                <p className="text-xs text-slate-400">Due date</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : 'No deadline'}
                </p>
            </div>

            <div>
                <p className="text-xs text-slate-400">Created on</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                {new Date(task.createdAt).toLocaleDateString()}
                </p>
            </div>
            </div>
        </div>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === 'activity'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity size={16} />
            Activity
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('comments')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === 'comments'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare size={16} />
            Comments
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('attachments')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === 'attachments'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
            >
            <Paperclip size={16} />
            Attachments
            </button>

            <button
                type="button"
                onClick={() => setActiveTab('subtasks')}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    activeTab === 'subtasks'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
                >
                <ListChecks size={16} />
                Subtasks
            </button>
        </div>

        {/* Tab Content */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">

          {activeTab === 'activity' && (
            <div className="h-full overflow-y-auto p-6">
              <div className="mb-4">
                <h4 className="text-sm font-bold text-slate-900">
                  Activity history
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Track changes and updates made to this task.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                <TaskActivityTimeline
                  organizationId={organizationId}
                  taskId={task._id}
                />
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <TaskCommentsSection
              organizationId={organizationId}
              taskId={task._id}
              currentUserId={user?.id ?? ''}
              teamMembers={teamMembers}
              targetCommentId={targetCommentId}
            />
          )}

          {activeTab === 'attachments' && (
            <TaskAttachments
                organizationId={organizationId}
                taskId={task._id}
            />
            )}

            {activeTab === 'subtasks' && (
            <SubtasksSection
                organizationId={organizationId}
                projectId={
                typeof task.projectId === 'string'
                    ? task.projectId
                    : task.projectId._id
                }
                taskId={task._id}
                parentStatus={task.status}
            />
            )}

        </div>
      </aside>
    </div>
  );
}

export default TaskDetailsDrawer;
