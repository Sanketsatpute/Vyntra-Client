
import { useState } from 'react';
import { X, Mail, UserPlus } from 'lucide-react';

import type {
  CreateInvitationPayload,
  InvitationRole,
} from '../types/team.types';

interface InviteMemberModalProps {
  onClose: () => void;
  onSubmit: (payload: CreateInvitationPayload) => Promise<void>;
  isPending: boolean;
  errorMessage: string;
  invitationUrl?: string;
}

function InviteMemberModal({
  onClose,
  onSubmit,
  isPending,
  errorMessage,
  invitationUrl,
}: InviteMemberModalProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InvitationRole>('member');
  const [validationError, setValidationError] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setValidationError('Email address is required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    await onSubmit({
      email: normalizedEmail,
      role,
    });
  }

  async function copyInvitationLink() {
    if (invitationUrl) {
      await navigator.clipboard.writeText(invitationUrl);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <UserPlus size={21} />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Invite team member
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Invite someone to collaborate in your workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        {invitationUrl ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
              Invitation created successfully!
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Invitation link
              </label>

              <input
                readOnly
                value={invitationUrl}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-600"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
              >
                Close
              </button>

              <button
                type="button"
                onClick={copyInvitationLink}
                className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Copy invitation link
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Assign role
              </label>

              <select
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as InvitationRole)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>

              <p className="mt-1.5 text-xs text-slate-500">
                Admins can manage team members and invitations.
              </p>
            </div>

            {(validationError || errorMessage) && (
              <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {validationError || errorMessage}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <UserPlus size={16} />
                {isPending ? 'Sending...' : 'Create invitation'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default InviteMemberModal;
