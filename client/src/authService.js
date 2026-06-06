import { apiService } from './apiService';

export const authService = {
    // Save user in localStorage
    login: async (username, password) => {
        const users = await apiService.getUserByUsername(username);
        const user = users[0];

        if (user && user.password === password) {
            localStorage.setItem('user', JSON.stringify(user));
            return user;
        }
        throw new Error('Invalid username or password');
    },

    // Remove user from localStorage
    logout: () => {
        localStorage.removeItem('user');
        window.location.hash = '#/login';
    },

    // Get current user from localStorage
    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    // Check if user is logged in
    isLoggedIn: () => {
        return localStorage.getItem('user') !== null;
    },

    // Check if user is admin
    isAdmin: () => {
        const user = JSON.parse(localStorage.getItem('user'));
        return user && user.role === 'admin';
    }
};
