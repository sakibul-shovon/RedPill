export const storeToken = (token) => localStorage.setItem('token', token);
export const getToken = () => localStorage.getItem('token');
export const removeToken = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
};
export const isLoggedIn = () => !!getToken();
export const storeUserId = (id) => localStorage.setItem('userId', id.toString());
export const getUserId = () => parseInt(localStorage.getItem('userId'));

// Function to get current user info
export const getCurrentUser = () => {
    const userId = getUserId();
    const token = getToken();
    if (!userId || !token) return null;
    
    return {
        id: userId,
        token: token
    };
};

// Function to get authorization header for API requests
export const getAuthHeader = () => {
    const token = getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};