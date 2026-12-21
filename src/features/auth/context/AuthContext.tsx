import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { authService, type AuthUser, type LoginPayload, type RegisterPayload } from '../services/authService';

interface AuthContextType {
    user: AuthUser | null;
    organizationId: string | null;
    loading: boolean;
    login: (payload: LoginPayload) => Promise<void>;
    register: (payload: RegisterPayload) => Promise<void>;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined,
);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [organizationId, setOrganizationId] = useState<string | null>(null);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
            // 1. Restore the authenticated user.
            // The Axios interceptor handles access-token refresh.
            const response = await authService.getMe();

            setUser(response.user);

            // 2. Fetch the user's organizations again.
            const organizations = await authService.getOrganizations();

            // 3. Restore the active organization.
            setOrganizationId(
                organizations[0]?.organizationId?._id ?? null,
            );
            } catch (error) {
            console.error('Authentication initialization failed:', error);

            setUser(null);
            setOrganizationId(null);
            } finally {
            setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    const login = async (payload: LoginPayload) => {
        const response = await authService.login(payload);

        setUser(response.user);
        await loadOrganizations();
    };

    const register = async (payload: RegisterPayload) => {
        await authService.register(payload);
    };

    const logout = async () => {
        try {
            await authService.logout();
        } finally {
            setUser(null);
            setOrganizationId(null);
        }
    };

    const loadOrganizations = async () => {
        const organizations = await authService.getOrganizations();

        setOrganizationId(
            organizations[0]?.organizationId?._id ?? null,
        );
    };

    return (
        <AuthContext.Provider value={{ user, organizationId, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}