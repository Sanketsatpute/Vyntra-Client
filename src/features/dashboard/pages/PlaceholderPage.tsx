
import { useLocation } from 'react-router';
import { Construction } from 'lucide-react';

const pageDetails: Record<string, { title: string; description: string }> = {
  '/app/projects': {
    title: 'Projects',
    description: 'Create, organize and track your workspace projects.'
  },
  '/app/tasks': {
    title: 'Tasks',
    description: 'Manage tasks, priorities, assignments and deadlines.'
  },
  '/app/team': {
    title: 'Team',
    description: 'Manage workspace members and their roles.'
  },
  '/app/settings': {
    title: 'Settings',
    description: 'Configure your workspace and account preferences.'
  }
};

function PlaceholderPage() {
  const { pathname } = useLocation();
  const page = pageDetails[pathname] ?? {
    title: 'Coming soon',
    description: 'This feature is under development.'
  };

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="rounded-2xl bg-indigo-50 p-5 text-indigo-600">
        <Construction size={32} />
      </div>

      <h2 className="mt-5 text-2xl font-bold text-slate-900">
        {page.title}
      </h2>

      <p className="mt-2 max-w-md text-sm text-slate-500">
        {page.description}
      </p>

      <span className="mt-5 rounded-full bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700">
        Coming soon
      </span>
    </div>
  );
}

export default PlaceholderPage;
