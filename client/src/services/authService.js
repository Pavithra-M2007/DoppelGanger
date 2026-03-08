export const authService = {
  login: async (email, password) => {
    const mockUser = {
      name: email.includes('admin') ? 'Admin User' : 'Maintenance User',
      email: email,
      role: email.includes('admin') ? 'Admin' : 'Maintenance'
    };
    return { user: mockUser, token: 'mock-token-12345' };
  },

  register: async (userData) => {
    return { user: userData, token: 'mock-token-12345' };
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};
