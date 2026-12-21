export interface TeamMemberUser {
  _id: string;
  fullName: string;
  email: string;
}

export interface TeamMember {
  _id: string;
  userId: TeamMemberUser;
  organizationId: string;
  role: OrganizationRole;
  createdAt: string;
}

export interface InviteMemberPayload {
  email: string;
  role: OrganizationRole;
}

export type OrganizationRole = 'owner' | 'admin' | 'member';

export type InvitationRole = 'admin' | 'member';

export type InvitationStatus =
  | 'pending'
  | 'accepted'
  | 'revoked'
  | 'expired';

export interface TeamMemberUser {
  _id: string;
  fullName: string;
  email: string;
}

export interface TeamMember {
  _id: string;
  userId: TeamMemberUser;
  organizationId: string;
  role: OrganizationRole;
  createdAt: string;
}

export interface CreateInvitationPayload {
  email: string;
  role: InvitationRole;
}

export interface OrganizationInvitation {
  _id: string;
  email: string;
  role: InvitationRole;
  status: InvitationStatus;
  expiresAt: string;
  invitedBy: TeamMemberUser | null;
  acceptedBy: TeamMemberUser | null;
  acceptedAt: string | null;
  createdAt: string;
}

export interface CreateInvitationResponse {
  message: string;
  invitationId: string;
  email: string;
  role: InvitationRole;
  expiresAt: string;
  invitationUrl: string;
}

export interface InvitationActionResponse {
  message: string;
  invitationId: string;
  status?: InvitationStatus;
  email?: string;
  role?: InvitationRole;
  expiresAt?: string;
  invitationUrl?: string;
}
