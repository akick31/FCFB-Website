import apiClient from './apiClient';
import { getUserById } from './userApi';

const toPlainObject = (maybeFormData) =>
    maybeFormData instanceof FormData ? Object.fromEntries(maybeFormData.entries()) : maybeFormData;

export const registerUser = async (formOrObj) => {
    try {
        const body = toPlainObject(formOrObj);
        const response = await apiClient.post('/auth/register', body);
        return response.data;
    } catch (error) {
        console.error('Failed to register user:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to register user');
        }
        throw new Error('An unexpected error occurred during registration');
    }
};

export const login = async (usernameOrEmail, password, setIsAuthenticated, setUser, signal) => {
    let sessionToken = localStorage.getItem('token');
    const isCurrentSession = () => !signal?.aborted && localStorage.getItem('token') === sessionToken;
    try {
        const response = await apiClient.post('/auth/login', { usernameOrEmail, password });
        if (!isCurrentSession()) {
            return;
        }

        if (response.status !== 200) {
            setIsAuthenticated(false);
            setUser({});
            return false;
        }

        const auth = response.data;

        const token = auth?.token ?? auth?.session?.token ?? auth?.accessToken ?? auth?.jwt ?? null;
        const userId = auth?.userId ?? auth?.user?.id ?? auth?.user_id ?? auth?.id ?? null;
        const role = auth?.role ?? auth?.user?.role ?? null;

        if (!token || !userId) {
            throw new Error('Login response missing token or userId');
        }

        localStorage.setItem('token', token);
        sessionToken = String(token);
        localStorage.setItem('userId', String(userId));
        if (role != null) {
            localStorage.setItem('role', String(role));
        } else {
            localStorage.removeItem('role');
        }

        const userData = await getUserById(userId);
        if (!isCurrentSession()) {
            return;
        }

        setIsAuthenticated(true);
        setUser(userData);

        return true;
    } catch (error) {
        const currentToken = localStorage.getItem('token');
        if (signal?.aborted || (currentToken && currentToken !== sessionToken)) {
            return;
        }
        if (error.config) {
            const status = error.response?.status;
            const details = [error.message, error.code, status == null ? null : `HTTP ${status}`]
                .filter(Boolean)
                .join(', ');
            console.error(`Login failed: ${details || 'unknown error'}`);
        }
        if (error.response) {
            throw new Error(error.response.data.error || 'Login failed');
        }
        throw new Error('An unexpected error occurred during login');
    }
};

export const refreshSession = async () => {
    const response = await apiClient.post('/auth/refresh');
    const token = response.data?.token;
    if (!token) {
        throw new Error('Refresh response missing token');
    }

    localStorage.setItem('token', token);
    if (response.data?.role != null) {
        localStorage.setItem('role', String(response.data.role));
    }
    return token;
};

export const logout = async (setIsAuthenticated, setUser, setIsAdmin) => {
    try {
        const token = localStorage.getItem('token');
        const response = await apiClient.post('/auth/logout', null, {
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 200 && localStorage.getItem('token') === token) {
            localStorage.removeItem('token');
            localStorage.removeItem('userId');
            localStorage.removeItem('role');
            setIsAuthenticated(false);
            if (typeof setIsAdmin === 'function') {
                setIsAdmin(false);
            }
            setUser({});
            return true;
        }

        return false;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.error || 'Logout failed');
        }
        throw new Error('An unexpected error occurred during logout');
    }
};

export const forgotPassword = async (email) => {
    try {
        const response = await apiClient.post('/auth/forgot-password', { email });
        return response.data;
    } catch (error) {
        console.error('Failed to send forgot password request:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to send forgot password request');
        }
        throw new Error('An unexpected error occurred while sending forgot password request');
    }
};

export const resetPassword = async (token, newPassword) => {
    try {
        const response = await apiClient.post('/auth/reset-password', {
            token,
            newPassword,
        });
        return response.data;
    } catch (error) {
        console.error('Failed to reset password:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to reset password');
        }
        throw new Error('An unexpected error occurred while resetting password');
    }
};

export const verifyEmail = async (token) => {
    if (!token) {
        return;
    }
    try {
        const response = await apiClient.get('/auth/verify-email', { params: { token } });
        return response.data;
    } catch (error) {
        console.error('Email verification failed:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Email verification failed');
        }
        throw new Error('An unexpected error occurred during email verification');
    }
};

export const resendVerificationEmail = async (newSignupId) => {
    if (!newSignupId) {
        return;
    }
    try {
        const response = await apiClient.post('/auth/verification-email/resend', null, { params: { newSignupId } });
        return response.data;
    } catch (error) {
        console.error('Failed to resend verification email:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to resend verification email');
        }
        throw new Error('An unexpected error occurred while resending verification email');
    }
};

export const apiWithAuth = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');

    const config = {
        url: endpoint,
        method: options.method || 'get',
        ...options,
        headers: {
            ...(options.headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    };

    try {
        const response = await apiClient.request(config);
        return response.data;
    } catch (error) {
        console.error('API request failed:');
        if (error.response) {
            throw new Error(error.response.data.error || 'API request failed');
        }
        throw new Error('An unexpected error occurred during the API request');
    }
};
