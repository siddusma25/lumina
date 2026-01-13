
export interface Channel {
  id: string;
  name: string;
  logo: string;
  url: string;
  group: string;
  country: string;
  language: string;
}

export interface Category {
  title: string;
  channels: Channel[];
}

export interface UserPreferences {
  favorites: string[];
  recent: string[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: 'admin' | 'user';
  status: 'active' | 'banned' | 'pending';
  createdAt: string;
  authMethod?: 'email' | 'google';
}

export interface SmtpConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
  fromName: string;
  lastConnected: string | null;
}
