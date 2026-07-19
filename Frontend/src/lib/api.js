const API_BASE = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000/api';

export const getToken = () => localStorage.getItem('token');

export const setToken = (token) => localStorage.setItem('token', token);

export const clearToken = () => localStorage.removeItem('token');

const getErrorMessage = (payload) => {
    if (!payload) return 'API error';
    if (typeof payload === 'string') return payload;
    if (payload.error) {
        if (typeof payload.error === 'string') return payload.error;
        if (payload.error.message) return payload.error.message;
        if (payload.error.error) return payload.error.error;
    }
    if (payload.message) return payload.message;
    return 'API error';
};

const refreshToken = async () => {
    const token = getToken();
    if (!token) throw new Error('No token to refresh');

    try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            throw new Error('Token refresh failed');
        }

        const data = await res.json();
        setToken(data.token);
        return data.token;
    } catch (err) {
        clearToken();
        throw err;
    }
};

export const apiFetch = async (endpoint, options = {}) => {
    let token = getToken();
    if (!token) {
        throw new Error('Please sign in first before continuing.');
    }

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    let res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });

    // If we get 401 Invalid token, try to refresh and retry
    if (res.status === 401 && token) {
        const errorData = await res.json();
        if (errorData.error === 'Invalid token') {
            try {
                const newToken = await refreshToken();
                headers['Authorization'] = `Bearer ${newToken}`;
                res = await fetch(`${API_BASE}${endpoint}`, {
                    ...options,
                    headers
                });
            } catch (refreshErr) {
                // Refresh failed, clear token and throw original error
                clearToken();
                throw new Error(errorData.error || 'API error');
            }
        }
    }

    if (!res.ok) {
        let errorPayload = null;
        try {
            errorPayload = await res.json();
        } catch (_) {
            errorPayload = null;
        }
        throw new Error(getErrorMessage(errorPayload));
    }

    return res.json();
};
