
import {
  RefreshCw,
  Ban,
  Mail,
  CalendarDays,
} from 'lucide-react';

import type { OrganizationInvitation } from '../types/team.types';

interface InvitationTableProps {
  invitations: OrganizationInvitation[];
  onRevoke: (id: string) => void;
  onResend: (id: string) => void;
  revokingId: string | null;
  resendingId: string | null;
}

const statusStyles = {
  pending: 'bg-blue-50 text-blue-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  expired: 'bg-amber-50 text-amber-700',
  revoked: 'bg-rose-50 text-rose-700',
};

function InvitationTable({
  invitations,
  onRevoke,
  onResend,
  revokingId,
  resendingId,
}: InvitationTableProps) {
  if (invitations.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
        <Mail className="mx-auto text-slate-400" size={32} />

        <h3 className="mt-3 font-semibold text-slate-800">
          No invitations yet
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Invitations you create will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left">
          <thead className="bg-slate-50">
            <tr>
              {['Email', 'Role', 'Status', 'Invited on', 'Expires on', 'Actions'].map(
                (heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {invitations.map((invitation) => {
              const isRevoking = revokingId === invitation._id;
              const isResending = resendingId === invitation._id;

              return (
                <tr key={invitation._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-800">
                      {invitation.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm capitalize text-slate-600">
                      {invitation.role}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[invitation.status]}`}
                    >
                      {invitation.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {new Date(invitation.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <CalendarDays size={14} />
                      {new Date(invitation.expiresAt).toLocaleDateString()}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {invitation.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => onRevoke(invitation._id)}
                          disabled={isRevoking || isResending}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Ban size={14} />
                          {isRevoking ? 'Revoking...' : 'Revoke'}
                        </button>
                      )}

                      {invitation.status === 'expired' && (
                        <button
                          type="button"
                          onClick={() => onResend(invitation._id)}
                          disabled={isResending || isRevoking}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                        >
                          <RefreshCw size={14} />
                          {isResending ? 'Resending...' : 'Resend'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InvitationTable;
