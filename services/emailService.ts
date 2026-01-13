
import { SmtpConfig } from '../types';

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
  userName: string;
  inviteLink: string;
}

export interface SentLog {
  id: string;
  to: string;
  subject: string;
  timestamp: string;
  status: 'delivered' | 'failed' | 'queued';
  gateway: string;
  details?: string;
}

const LOGS_KEY = 'lumina_email_logs';
const CONFIG_KEY = 'lumina_smtp_config';

const INITIAL_CONFIG: SmtpConfig = {
  serviceId: '',
  templateId: '',
  publicKey: '', 
  fromName: 'CyberStream Support',
  lastConnected: null
};

export const emailService = {
  getConfig: (): SmtpConfig => {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (!saved) {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(INITIAL_CONFIG));
      return INITIAL_CONFIG;
    }
    return JSON.parse(saved);
  },

  saveConfig: (config: SmtpConfig) => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  },

  testConnection: async (config: SmtpConfig): Promise<{ success: boolean; message: string }> => {
    const emailjs = (window as any).emailjs;
    if (!emailjs) return { success: false, message: "EmailJS SDK not loaded" };

    try {
      emailjs.init(config.publicKey);
      const response = await emailjs.send(config.serviceId, config.templateId, {
        to_email: "test@lumina.io",
        from_name: "CyberStream Relay",
        subject: "Verification",
        message: "Connection test successful.",
        invite_link: window.location.origin
      });

      if (response.status === 200) {
        const updatedConfig = { ...config, lastConnected: new Date().toISOString() };
        emailService.saveConfig(updatedConfig);
        return { success: true, message: "OK" };
      }
      return { success: false, message: "Handshake Failed" };
    } catch (error: any) {
      return { success: false, message: error.text || error.message || "Credential Error" };
    }
  },

  dispatchInBackground: (payload: EmailPayload): string => {
    const logId = Math.random().toString(36).substr(2, 9);
    const config = emailService.getConfig();
    const emailjs = (window as any).emailjs;
    
    const logs = emailService.getLogs();
    const newLog: SentLog = {
      id: logId,
      to: payload.to,
      subject: payload.subject,
      timestamp: new Date().toISOString(),
      status: 'queued',
      gateway: 'CyberStream'
    };
    localStorage.setItem(LOGS_KEY, JSON.stringify([newLog, ...logs]));

    if (emailjs && config.serviceId && config.publicKey) {
      emailjs.init(config.publicKey);
      
      emailjs.send(config.serviceId, config.templateId, {
        to_email: payload.to,
        from_name: config.fromName,
        subject: payload.subject,
        message: payload.body,
        user_name: payload.userName,
        invite_link: payload.inviteLink // Exact match for user's template mapping
      }).then(() => {
        const currentLogs = emailService.getLogs();
        localStorage.setItem(LOGS_KEY, JSON.stringify(currentLogs.map(l => 
          l.id === logId ? { ...l, status: 'delivered' } : l
        )));
      }).catch((err: any) => {
        const currentLogs = emailService.getLogs();
        localStorage.setItem(LOGS_KEY, JSON.stringify(currentLogs.map(l => 
          l.id === logId ? { ...l, status: 'failed', details: err.text || err.message } : l
        )));
      });
    }

    return logId;
  },

  getLogs: (): SentLog[] => {
    const saved = localStorage.getItem(LOGS_KEY);
    return saved ? JSON.parse(saved) : [];
  },

  clearLogs: () => {
    localStorage.removeItem(LOGS_KEY);
  }
};
