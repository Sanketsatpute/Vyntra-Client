
import api from '../../../services/api';

import type {
  TeamMember,
  OrganizationInvitation,
  CreateInvitationPayload,
  CreateInvitationResponse,
  InvitationActionResponse,
} from '../types/team.types';

export const teamService = {
  // Fetch organization members.
  async getMembers(organizationId: string): Promise<TeamMember[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/members`,
    );

    return data;
  },

  // Fetch organization invitations.
  async getInvitations(
    organizationId: string,
  ): Promise<OrganizationInvitation[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/invitations`,
    );

    return data;
  },

  // Create a new invitation.
  async createInvitation(
    organizationId: string,
    payload: CreateInvitationPayload,
  ): Promise<CreateInvitationResponse> {
    const { data } = await api.post(
      `/organizations/${organizationId}/invitations`,
      payload,
    );

    return data;
  },

  // Revoke a pending invitation.
  async revokeInvitation(
    organizationId: string,
    invitationId: string,
  ): Promise<InvitationActionResponse> {
    const { data } = await api.patch(
      `/organizations/${organizationId}/invitations/${invitationId}/revoke`,
    );

    return data;
  },

  // Resend an expired invitation.
  async resendInvitation(
    organizationId: string,
    invitationId: string,
  ): Promise<InvitationActionResponse> {
    const { data } = await api.post(
      `/organizations/${organizationId}/invitations/${invitationId}/resend`,
    );

    return data;
  },
};
