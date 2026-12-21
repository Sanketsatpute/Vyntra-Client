
import api from '../../../services/api';

export interface InvitationDetails {
  email: string;
  role: 'admin' | 'member';
  expiresAt: string;
  organizationId: {
    _id: string;
    name: string;
    slug: string;
  };
}

export const invitationService = {
    async getInvitation(token: string): Promise<InvitationDetails> {
        const { data } = await api.get(`/invitations/${token}`);
        console.log('INVITATION API RESPONSE:', data);
        return data;
    },

    async acceptInvitation(token: string) {
        const { data } = await api.post(`/invitations/${token}/accept`);
        return data;
    },

    async registerAndAccept(
        token: string,
        payload: { fullName: string; password: string },
    ) {
        const { data } = await api.post(
            `/invitations/${token}/register-and-accept`,
            payload,
        );

        return data;
    },
};
