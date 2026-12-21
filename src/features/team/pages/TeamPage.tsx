
import { useState } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  Users,
  Search,
  ShieldCheck,
  Crown,
  UserRound,
  CalendarDays,
  Plus,
  Mail,
  Copy,
  CheckCircle2,
} from 'lucide-react';

import { useAuth } from '../../auth/context/UseAuth';
import { teamService } from '../services/teamService';

import InviteMemberModal from '../components/InviteMemberModal';
import InvitationTable from '../components/InvitationTable';

import type {
  TeamMember,
  OrganizationRole,
  CreateInvitationPayload,
} from '../types/team.types';
import CustomSelect from '../../../generic/CustomSelect';

const roleStyles: Record<OrganizationRole, string> = {
  owner: 'bg-amber-50 text-amber-700',
  admin: 'bg-blue-50 text-blue-700',
  member: 'bg-slate-100 text-slate-600',
};

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function TeamPage() {
  const { organizationId } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitationUrl, setInvitationUrl] = useState('');
  const [invitationError, setInvitationError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const membersQueryKey = ['team-members', organizationId];
  const invitationsQueryKey = ['team-invitations', organizationId];

  // Fetch team members.
  const {
    data: members = [],
    isLoading: membersLoading,
    isError: membersError,
    refetch: refetchMembers,
  } = useQuery({
    queryKey: membersQueryKey,
    queryFn: () => teamService.getMembers(organizationId!),
    enabled: Boolean(organizationId),
  });

  // Fetch invitations.
  const {
    data: invitations = [],
    isLoading: invitationsLoading,
    isError: invitationsError,
    refetch: refetchInvitations,
  } = useQuery({
    queryKey: invitationsQueryKey,
    queryFn: () => teamService.getInvitations(organizationId!),
    enabled: Boolean(organizationId),
  });

  // Create invitation.
  const createInvitationMutation = useMutation({
    mutationFn: (payload: CreateInvitationPayload) =>
      teamService.createInvitation(organizationId!, payload),

    onSuccess: (response) => {
      setInvitationUrl(response.invitationUrl);
      setInvitationError('');

      queryClient.invalidateQueries({
        queryKey: invitationsQueryKey,
      });
    },

    onError: () => {
      setInvitationError(
        'Unable to create invitation. Please check the email and try again.',
      );
    },
  });

  // Revoke invitation.
  const revokeInvitationMutation = useMutation({
    mutationFn: (invitationId: string) =>
      teamService.revokeInvitation(organizationId!, invitationId),

    onSuccess: () => {
      setActionMessage('Invitation revoked successfully.');

      queryClient.invalidateQueries({
        queryKey: invitationsQueryKey,
      });
    },
  });

  // Resend invitation.
  const resendInvitationMutation = useMutation({
    mutationFn: (invitationId: string) =>
      teamService.resendInvitation(organizationId!, invitationId),

    onSuccess: (response) => {
      setInvitationUrl(response.invitationUrl ?? '');
      setActionMessage('Invitation resent successfully.');

      queryClient.invalidateQueries({
        queryKey: invitationsQueryKey,
      });
    },
  });

  async function handleCreateInvitation(
    payload: CreateInvitationPayload,
  ) {
    setInvitationError('');

    try {
      await createInvitationMutation.mutateAsync(payload);
    } catch {
      // Error is displayed inside the invitation modal.
    }
  }

  function closeInviteModal() {
    setInviteModalOpen(false);
    setInvitationUrl('');
    setInvitationError('');
  }

  function handleRevokeInvitation(invitationId: string) {
    const confirmed = window.confirm(
      'Are you sure you want to revoke this invitation?',
    );

    if (!confirmed) return;

    setActionMessage('');
    revokeInvitationMutation.mutate(invitationId);
  }

  function handleResendInvitation(invitationId: string) {
    setActionMessage('');
    resendInvitationMutation.mutate(invitationId);
  }

  async function copyInvitationLink() {
    if (!invitationUrl) return;

    try {
      await navigator.clipboard.writeText(invitationUrl);
      setActionMessage('Invitation link copied successfully.');
    } catch {
      setActionMessage(
        'Unable to copy the invitation link. Please copy it manually.',
      );
    }
  }

  const filteredMembers = members.filter((member: TeamMember) => {
    const name = member.userId?.fullName ?? '';
    const email = member.userId?.email ?? '';

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === 'all' || member.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const ownerCount = members.filter((m) => m.role === 'owner').length;
  const adminCount = members.filter((m) => m.role === 'admin').length;
  const memberCount = members.filter((m) => m.role === 'member').length;

  if (!organizationId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        No organization is associated with this account.
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Team Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your organization's members and invitations.
          </p>
        </div>

        <button
          onClick={() => {
            setInvitationError('');
            setInvitationUrl('');
            setInviteModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Invite member
        </button>
      </section>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Owners"
          count={ownerCount}
          icon={<Crown size={20} />}
          color="amber"
        />

        <SummaryCard
          label="Admins"
          count={adminCount}
          icon={<ShieldCheck size={20} />}
          color="blue"
        />

        <SummaryCard
          label="Members"
          count={memberCount}
          icon={<UserRound size={20} />}
          color="slate"
        />
      </section>

      {/* Team members */}
      <section className="space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Team members
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            People who currently belong to this organization.
          </p>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

            <CustomSelect
            value={roleFilter}
            onChange={setRoleFilter}
            menuAlign="right"
            options={[
                { value: 'all', label: 'All roles' },
                { value: 'owner', label: 'Owner' },
                { value: 'admin', label: 'Admin' },
                { value: 'member', label: 'Member' },
            ]}
            />
        </div>

        {membersLoading && (
          <p className="py-12 text-center text-sm text-slate-500">
            Loading team members...
          </p>
        )}

        {membersError && (
          <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            Unable to load team members.
            <button
              onClick={() => refetchMembers()}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!membersLoading && !membersError && filteredMembers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
            <Users className="mx-auto text-slate-400" size={36} />

            <h3 className="mt-4 font-semibold text-slate-800">
              {members.length === 0
                ? 'No team members found'
                : 'No matching members'}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {members.length === 0
                ? 'Invite your first team member to get started.'
                : 'Try changing your search or role filter.'}
            </p>
          </div>
        )}

        {/* Member cards */}
        {!membersLoading && !membersError && filteredMembers.length > 0 && (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredMembers.map((member) => {
              const name = member.userId?.fullName ?? 'Unknown user';
              const email = member.userId?.email ?? 'No email available';

              return (
                <article
                  key={member._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-700">
                      {getInitials(name)}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-900">
                        {name}
                      </h3>

                      <p className="truncate text-sm text-slate-500">
                        {email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleStyles[member.role]}`}
                    >
                      {member.role}
                    </span>

                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      Joined {new Date(member.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </section>

      {/* Invitations */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Invitations
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Track and manage invitations sent to new members.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 text-sm text-slate-500">
            <Mail size={17} />
            {invitations.length} invitations
          </div>
        </div>

        {actionMessage && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={17} />
            {actionMessage}
          </div>
        )}

        {invitationUrl && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">
              Invitation link generated
            </p>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                readOnly
                value={invitationUrl}
                className="min-w-0 flex-1 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-xs text-slate-600"
              />

              <button
                onClick={copyInvitationLink}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Copy size={15} />
                Copy link
              </button>
            </div>
          </div>
        )}

        {invitationsLoading && (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading invitations...
          </p>
        )}

        {invitationsError && (
          <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            Unable to load invitations. This may happen if your account
            doesn't have permission to view them.
            <button
              onClick={() => refetchInvitations()}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!invitationsLoading && !invitationsError && (
          <InvitationTable
            invitations={invitations}
            onRevoke={handleRevokeInvitation}
            onResend={handleResendInvitation}
            revokingId={
              revokeInvitationMutation.isPending
                ? revokeInvitationMutation.variables
                : null
            }
            resendingId={
              resendInvitationMutation.isPending
                ? resendInvitationMutation.variables
                : null
            }
          />
        )}
      </section>

      {/* Invite modal */}
      {inviteModalOpen && (
        <InviteMemberModal
          onClose={closeInviteModal}
          onSubmit={handleCreateInvitation}
          isPending={createInvitationMutation.isPending}
          errorMessage={invitationError}
          invitationUrl={invitationUrl}
        />
      )}
    </div>
  );
}

interface SummaryCardProps {
  label: string;
  count: number;
  icon: React.ReactNode;
  color: 'amber' | 'blue' | 'slate';
}

function SummaryCard({
  label,
  count,
  icon,
  color,
}: SummaryCardProps) {
  const styles = {
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-blue-50 text-blue-600',
    slate: 'bg-slate-100 text-slate-600',
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <h3 className="mt-3 text-2xl font-bold text-slate-900">
        {count}
      </h3>
    </article>
  );
}

export default TeamPage;
