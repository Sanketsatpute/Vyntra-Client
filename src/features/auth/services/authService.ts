import api from '../../../services/api';
export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    fullName: string;
    email: string;
    organizationName: string;
    password: string;
}

export interface AuthUser {
    id: string;
    fullName: string;
    email: string;
}

interface AuthResponse {
    message: string;
    user: AuthUser;
}

export interface OrganizationMembership {
  organizationId: {
    _id: string;
    name: string;
    slug: string;
  };
  role: 'owner' | 'admin' | 'member';
}

export const authService = {
    async register(payload: RegisterPayload) {
        const { data } = await api.post('/auth/register', payload);
        return data;
    },

    async login(payload: LoginPayload): Promise<AuthResponse> {
        const { data } = await api.post('/auth/login', payload);
        return data;
    },

    async getMe(): Promise<AuthResponse> {
        const { data } = await api.get('/auth/me');
        return data;
    },

    async refresh(): Promise<void> {
        await api.post('/auth/refresh');
    },

    async logout(){
        const { data } = await api.post('/auth/logout');
        return data;
    },

    async getOrganizations(): Promise<OrganizationMembership[]> {
        const { data } = await api.get('/auth/organizations');
        return data;
    }
};