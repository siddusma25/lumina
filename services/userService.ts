
import { User } from '../types';

const USERS_KEY = 'lumina_users_db';
const ADMIN_EMAIL = 'siddusama25@gmail.com';

const INITIAL_USERS: User[] = [
  {
    id: '1',
    email: ADMIN_EMAIL,
    name: 'Sid Sama',
    avatar: 'https://picsum.photos/seed/sid/100/100',
    role: 'admin',
    status: 'active',
    authMethod: 'google',
    createdAt: new Date('2024-01-01').toISOString()
  },
  {
    id: '2',
    email: 'guest@lumina.io',
    name: 'Guest Watcher',
    avatar: 'https://picsum.photos/seed/guest/100/100',
    role: 'user',
    status: 'active',
    authMethod: 'email',
    createdAt: new Date('2024-01-15').toISOString()
  }
];

export const userService = {
  getUsers: (): User[] => {
    const saved = localStorage.getItem(USERS_KEY);
    if (!saved) {
      localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(saved);
  },

  getUserById: (id: string): User | undefined => {
    return userService.getUsers().find(u => u.id === id);
  },

  saveUsers: (users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  addUser: (userData: Omit<User, 'id' | 'createdAt' | 'status'>, isInvite: boolean = false): User => {
    const users = userService.getUsers();
    
    // Prevent duplicate emails
    const existing = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) {
      // Update existing user data if they are upgrading to Google Auth
      if (userData.authMethod === 'google' && existing.authMethod !== 'google') {
        // Fix: Explicitly type 'updated' as User to prevent 'authMethod' from being widened to 'string'
        const updated: User = { ...existing, ...userData, authMethod: 'google' };
        userService.updateUser(existing.id, updated);
        return updated;
      }
      return existing;
    }

    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substr(2, 9),
      status: isInvite ? 'pending' : 'active',
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [newUser, ...users];
    userService.saveUsers(updatedUsers);
    return newUser;
  },

  updateUser: (userId: string, updates: Partial<User>): User[] => {
    const users = userService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    
    if (index === -1) throw new Error('User not found');
    
    if (users[index].email === ADMIN_EMAIL && (updates.status === 'banned' || updates.role === 'user')) {
      throw new Error('Cannot downgrade or ban the primary administrator.');
    }

    users[index] = { ...users[index], ...updates };
    userService.saveUsers(users);
    return users;
  },

  deleteUser: (userId: string): User[] => {
    const users = userService.getUsers();
    const userToDelete = users.find(u => u.id === userId);
    
    if (userToDelete?.email === ADMIN_EMAIL) {
      throw new Error('Cannot delete the primary administrator account.');
    }

    const updatedUsers = users.filter(u => u.id !== userId);
    userService.saveUsers(updatedUsers);
    return updatedUsers;
  }
};
