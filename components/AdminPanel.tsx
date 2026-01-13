
import React, { useState, useEffect, useMemo } from 'react';
import { User, SmtpConfig } from '../types';
import { 
  Users, Activity, Trash2, Ban, CheckCircle, Search, Mail, 
  UserPlus, Loader2, Send, History, AlertTriangle, X,
  Server, Eye, EyeOff, Globe, AlertCircle, Zap, Database, HardDrive, Cpu, ExternalLink, Code, Copy, Check
} from 'lucide-react';
import InviteUserModal from './InviteUserModal';
import { generateInviteEmail } from '../services/geminiService';
import { emailService, SentLog } from '../services/emailService';

interface AdminPanelProps {
  users: User[];
  onUpdateUser: (userId: string, updates: Partial<User>) => void;
  onDeleteUser: (userId: string) => void;
  onInviteUser: (data: Omit<User, 'id' | 'createdAt' | 'status'>) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ users, onUpdateUser, onDeleteUser, onInviteUser }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'gateway' | 'stats'>('users');
  const [search, setSearch] = useState('');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  
  const [smtpConfig, setSmtpConfig] = useState<SmtpConfig>({
    serviceId: '',
    templateId: '',
    publicKey: '',
    fromName: 'CyberStream Admin',
    lastConnected: null
  });

  const [isTestingSmtp, setIsTestingSmtp] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [invitePreview, setInvitePreview] = useState<{ subject: string; body: string; user: any; link: string } | null>(null);
  const [emailLogs, setEmailLogs] = useState<SentLog[]>([]);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [simulatedLatency, setSimulatedLatency] = useState(8);

  useEffect(() => {
    const config = emailService.getConfig();
    if (config) setSmtpConfig(config);
    setEmailLogs(emailService.getLogs());

    const interval = setInterval(() => {
      setEmailLogs(emailService.getLogs());
      setSimulatedLatency(prev => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(5, Math.min(45, prev + delta));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const copyEmailJsTemplate = () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>You're Invited</title>
</head>
<body style="margin:0; padding:0; background-color:#000000; font-family:Arial, Helvetica, sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#000000;">
  <tr>
    <td align="center" style="padding:20px 10px;">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px; background-color:#141414; color:#ffffff; border-radius:8px; overflow:hidden;">
        <tr>
          <td align="center" style="padding:40px 20px 30px;">
            <div style="font-size:36px; font-weight:bold; color:#E50914; letter-spacing:1px;">CyberStream</div>
          </td>
        </tr>
        <tr>
          <td style="padding:0 30px 20px; font-size:22px; font-weight:bold;">You’ve been invited 🎉</td>
        </tr>
        <tr>
          <td style="padding:0 30px 30px; font-size:16px; line-height:1.6; color:#cccccc;">{{message}}</td>
        </tr>
        <tr>
          <td align="center" style="padding:0 30px 40px;">
            <a href="{{invite_link}}" style="display:inline-block; background-color:#E50914; color:#ffffff; text-decoration:none; padding:16px 40px; font-size:16px; font-weight:bold; border-radius:4px;">ACCEPT INVITATION</a>
          </td>
        </tr>
        <tr>
          <td style="padding:0 30px 30px; font-size:14px; line-height:1.5; color:#999999;">This invitation is personal and expires soon. If you did not request this invitation, you can safely ignore this email.</td>
        </tr>
        <tr>
          <td style="padding:20px 30px; font-size:12px; color:#666666; text-align:center; border-top:1px solid #333333;">© 2026 CyberStream. All rights reserved.<br>Need help? <a href="mailto:cybersofficer01@gmail.com" style="color:#999999; text-decoration:none;">cybersofficer01@gmail.com</a></td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
    navigator.clipboard.writeText(html);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 3000);
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 8000); 
  };

  const handleTestConnection = async () => {
    if (!smtpConfig.serviceId || !smtpConfig.publicKey) {
      showNotification('error', 'Credentials Missing.');
      return;
    }
    setIsTestingSmtp(true);
    try {
      const result = await emailService.testConnection(smtpConfig);
      if (result.success) {
        setSmtpConfig(emailService.getConfig());
        showNotification('success', 'Relay Verified.');
      } else {
        showNotification('error', `Failed: ${result.message}`);
      }
    } catch (e: any) {
      showNotification('error', `Error: ${e.message}`);
    } finally {
      setIsTestingSmtp(false);
    }
  };

  const handleInviteRequest = async (userData: Omit<User, 'id' | 'createdAt' | 'status'>, inviteLink: string) => {
    setIsInviting(true);
    try {
      const draft = await generateInviteEmail(userData.name, userData.role, inviteLink);
      setInvitePreview({ ...draft, user: userData, link: inviteLink });
    } catch (error) {
      onInviteUser(userData);
      showNotification('success', 'User added manually.');
    } finally {
      setIsInviting(false);
    }
  };

  const confirmInvite = () => {
    if (!invitePreview) return;
    emailService.dispatchInBackground({
      to: invitePreview.user.email,
      subject: invitePreview.subject,
      body: invitePreview.body,
      userName: invitePreview.user.name,
      inviteLink: invitePreview.link
    });
    onInviteUser({ ...invitePreview.user });
    showNotification('success', 'Invitation dispatched.');
    setInvitePreview(null);
  };

  const stats = useMemo(() => {
    const hasQueued = emailLogs.some(l => l.status === 'queued');
    return [
      { icon: Zap, label: 'RELAY LOAD', val: hasQueued ? 'Busy' : 'Idle', color: hasQueued ? 'text-yellow-500' : 'text-green-500', sub: 'EmailJS Relay' },
      { icon: Database, label: 'WATCHERS', val: users.length.toString(), color: 'text-blue-600', sub: 'Total Members' },
      { icon: Cpu, label: 'SYSTEM', val: 'Native', color: 'text-gray-400', sub: 'Lumina Core' },
      { icon: Globe, label: 'PING', val: `${simulatedLatency}ms`, color: 'text-purple-600', sub: 'Gateway Latency' }
    ];
  }, [emailLogs, users, simulatedLatency]);

  return (
    <div className="pt-24 px-4 md:px-12 min-h-screen">
      {notification && (
        <div className={`fixed top-24 right-4 z-[200] max-w-sm p-5 rounded-2xl shadow-2xl border animate-in slide-in-from-right-10 ${notification.type === 'success' ? 'bg-green-600 border-green-400' : 'bg-red-600 border-red-400'} text-white`}>
          <div className="flex gap-3 items-start">
             {notification.type === 'success' ? <CheckCircle className="mt-0.5" /> : <AlertTriangle className="mt-0.5" />}
             <p className="text-xs font-bold leading-tight flex-1">{notification.message}</p>
             <button onClick={() => setNotification(null)} className="opacity-60 hover:opacity-100"><X size={16} /></button>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-zinc-900 rounded-2xl border border-white/5 shadow-xl">
             <Server className="text-red-600" size={32} />
          </div>
          <div>
            <h2 className="text-4xl font-extrabold mb-2 tracking-tight font-poppins text-white">Admin Console</h2>
            <p className="flex items-center gap-2 text-gray-400 text-sm font-medium">
              <span className={`w-2.5 h-2.5 rounded-full ${smtpConfig.lastConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
              {smtpConfig.lastConnected ? 'Relay Active: CyberStream' : 'Gateway Offline'}
            </p>
          </div>
        </div>
        <button onClick={() => setIsInviteModalOpen(true)} className="flex items-center justify-center gap-2 bg-white text-black px-8 py-4 rounded-2xl font-bold hover:bg-gray-200 transition shadow-lg">
          {isInviting ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
          New Invitation
        </button>
      </div>

      <div className="flex gap-8 border-b border-white/10 mb-8 overflow-x-auto scrollbar-hide">
        {['Watchers', 'Dispatch Log', 'Relay Config', 'Stats'].map((label, idx) => {
          const ids = ['users', 'logs', 'gateway', 'stats'] as const;
          const icons = [Users, History, Server, Activity];
          const id = ids[idx];
          const Icon = icons[idx];
          return (
            <button key={id} onClick={() => setActiveTab(id)} className={`pb-4 px-2 font-bold whitespace-nowrap transition-all flex items-center gap-2 relative ${activeTab === id ? 'border-b-2 border-red-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </button>
          );
        })}
      </div>

      {activeTab === 'users' && (
        <div className="bg-zinc-900/30 rounded-2xl border border-white/10 overflow-hidden mb-20 shadow-2xl">
          <div className="p-6 border-b border-white/10 bg-white/5">
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input type="text" placeholder="Search members..." className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:border-red-600 transition text-white" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                <tr><th className="px-6 py-5">Watcher Identity</th><th className="px-6 py-5">Role</th><th className="px-6 py-5">Auth</th><th className="px-6 py-5">Status</th><th className="px-6 py-5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())).map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-all group">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><img src={user.avatar} className="w-10 h-10 rounded-lg object-cover" /><div><p className="font-bold text-sm text-white truncate">{user.name}</p><p className="text-xs text-gray-500 truncate">{user.email}</p></div></div></td>
                    <td className="px-6 py-4"><span className="text-[10px] font-black uppercase tracking-tighter text-blue-400 bg-blue-400/10 px-2 py-1 rounded">{user.role}</span></td>
                    <td className="px-6 py-4">
                      {user.authMethod === 'google' ? (
                        <div className="flex items-center gap-2 text-white/80" title="Google Authenticated">
                          <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-4 h-4" alt="G" />
                          <span className="text-[10px] font-bold">Verified</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-500" title="Email Only">
                          <Mail size={14} />
                          <span className="text-[10px] font-bold">Legacy</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4"><span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full border ${user.status === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/20' : user.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-red-600 text-white border-red-600'}`}>{user.status}</span></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onUpdateUser(user.id, { status: user.status === 'banned' ? 'active' : 'banned' })} className="p-2 rounded-lg bg-zinc-800 hover:bg-red-600 text-gray-400 hover:text-white transition"><Ban size={14} /></button>
                        <button onClick={() => onDeleteUser(user.id)} className="p-2 rounded-lg bg-zinc-800 hover:bg-white hover:text-black text-gray-400 transition"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'gateway' && (
        <div className="max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="bg-zinc-900/30 rounded-3xl border border-white/10 p-8 shadow-2xl space-y-8">
              <h3 className="text-2xl font-bold flex items-center gap-4 text-red-600"><Mail size={32} /> EmailJS Configuration</h3>
              <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Service ID</label>
                    <input className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 outline-none focus:border-red-600 transition font-mono text-sm text-white" value={smtpConfig.serviceId} onChange={e => setSmtpConfig({ ...smtpConfig, serviceId: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Template ID</label>
                    <input className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 outline-none focus:border-red-600 transition font-mono text-sm text-white" value={smtpConfig.templateId} onChange={e => setSmtpConfig({ ...smtpConfig, templateId: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Public Key</label>
                    <input className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 outline-none focus:border-red-600 transition font-mono text-sm text-white" value={smtpConfig.publicKey} onChange={e => setSmtpConfig({ ...smtpConfig, publicKey: e.target.value })} />
                  </div>
                  <button onClick={handleTestConnection} disabled={isTestingSmtp} className="w-full bg-white text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-200 transition shadow-xl disabled:opacity-50">
                    {isTestingSmtp ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle size={20} />} 
                    Save & Test
                  </button>
              </div>
            </div>

            <div className="space-y-6">
               <div className="bg-zinc-900/30 rounded-3xl border border-white/10 p-8">
                  <h4 className="text-xl font-bold mb-6 text-white flex items-center gap-2"><Code size={20} className="text-red-600" /> CyberStream Integration</h4>
                  <div className="space-y-6 text-sm">
                    <div className="p-4 bg-red-600/10 rounded-2xl border border-red-600/20 text-white">
                      <p className="font-bold mb-2">Fix Your Email Template</p>
                      <p className="text-xs mb-4 opacity-80">Copy the HTML below and paste it into your EmailJS template editor. It has all variables mapped correctly.</p>
                      <button 
                        onClick={copyEmailJsTemplate}
                        className="w-full py-3 bg-red-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-red-700 transition"
                      >
                        {copiedTemplate ? <Check size={14} /> : <Copy size={14} />}
                        {copiedTemplate ? 'Copied HTML!' : 'Copy Fixed Template HTML'}
                      </button>
                    </div>

                    <div className="p-4 bg-zinc-800/50 rounded-2xl border border-white/5 space-y-4">
                       <div>
                         <p className="text-[10px] font-black uppercase text-gray-500 mb-1 tracking-widest">Button Link Mapping</p>
                         <p className="text-[11px] text-gray-300">Set Button URL to: <code className="text-red-500 font-bold select-all">{"{{invite_link}}"}</code></p>
                       </div>
                       <div>
                         <p className="text-[10px] font-black uppercase text-gray-500 mb-1 tracking-widest">AI Content Mapping</p>
                         <p className="text-[11px] text-gray-300">Use <code className="text-red-500 font-bold select-all">{"{{message}}"}</code> to display the AI greeting.</p>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-zinc-900/30 rounded-2xl border border-white/10 overflow-hidden mb-20 shadow-2xl">
          <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
            <h3 className="flex items-center gap-2 font-bold text-white"><History size={18} /> Transmission Logs</h3>
            <button onClick={() => { emailService.clearLogs(); setEmailLogs([]); }} className="text-[10px] text-red-500 font-bold uppercase hover:underline tracking-widest">Clear</button>
          </div>
          <table className="w-full text-left">
            <thead className="text-[10px] text-gray-500 uppercase font-bold tracking-widest"><tr><th className="px-6 py-4">Recipient</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Time</th></tr></thead>
            <tbody className="divide-y divide-white/5">
              {emailLogs.length > 0 ? emailLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-white">{log.to}</td>
                  <td className="px-6 py-4"><span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border ${log.status === 'delivered' ? 'bg-green-500/10 text-green-500 border-green-500/20' : log.status === 'queued' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse' : 'bg-red-600 text-white border-red-600'}`}>{log.status}</span></td>
                  <td className="px-6 py-4 text-[10px] text-gray-500 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</td>
                </tr>
              )) : <tr><td colSpan={3} className="px-6 py-12 text-center text-gray-500 italic">No history found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, i) => (
              <div key={i} className="bg-zinc-900/40 p-6 rounded-3xl border border-white/5 shadow-xl hover:bg-zinc-900/60 transition-colors">
                <div className="flex items-center gap-4 mb-4"><div className="p-2 rounded-lg bg-white/5"><stat.icon size={24} className={stat.color} /></div><h4 className="text-gray-500 font-bold text-[10px] uppercase tracking-widest">{stat.label}</h4></div>
                <p className={`text-4xl font-black ${stat.color}`}>{stat.val}</p>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-2">{stat.sub}</p>
              </div>
            ))}
        </div>
      )}

      {invitePreview && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in">
           <div className="relative w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-3xl p-8 space-y-6 shadow-2xl">
              <div className="flex justify-between items-center"><h3 className="text-xl font-bold flex items-center gap-2 text-white"><Mail className="text-red-600" /> CyberStream Preview</h3><button onClick={() => setInvitePreview(null)} className="p-2 hover:bg-white/10 rounded-full text-white transition"><X size={20} /></button></div>
              <div className="p-6 bg-black/40 rounded-2xl border border-white/5 h-64 overflow-y-auto italic text-sm text-gray-300 leading-relaxed scrollbar-hide">{invitePreview.body}</div>
              <div className="p-3 bg-red-600/10 rounded-xl border border-red-600/20 text-[10px] text-red-400 font-bold uppercase tracking-wider text-center">
                This content will be placed inside your CyberStream template
              </div>
              <div className="flex gap-4">
                <button onClick={() => setInvitePreview(null)} className="flex-1 py-4 border border-white/10 rounded-xl font-bold text-white hover:bg-white/5 transition">Cancel</button>
                <button onClick={confirmInvite} className="flex-1 py-4 rounded-xl font-black bg-red-600 text-white hover:bg-red-700 flex items-center justify-center gap-2 shadow-xl shadow-red-600/20"><Send size={18} /> Dispatch Invitation</button>
              </div>
           </div>
        </div>
      )}
      {isInviteModalOpen && <InviteUserModal onClose={() => setIsInviteModalOpen(false)} onInvite={handleInviteRequest} />}
    </div>
  );
};

export default AdminPanel;
