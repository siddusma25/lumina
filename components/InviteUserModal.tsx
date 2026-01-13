
import React, { useState } from 'react';
import { X, Mail, User as UserIcon, Shield, AlertCircle, Link as LinkIcon, Copy, Check, Send } from 'lucide-react';
import { User } from '../types';
import { userService } from '../services/userService';

interface InviteUserModalProps {
  onClose: () => void;
  onInvite: (data: Omit<User, 'id' | 'createdAt' | 'status'>, inviteLink: string) => void;
}

const InviteUserModal: React.FC<InviteUserModalProps> = ({ onClose, onInvite }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user' as 'admin' | 'user',
    avatar: ''
  });
  const [error, setError] = useState('');
  const [inviteStep, setInviteStep] = useState<'form' | 'success'>('form');
  const [generatedLink, setGeneratedLink] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setError('Please fill in all required fields.');
      return;
    }
    
    try {
      // Create user as pending first
      const newUser = userService.addUser({
        ...formData,
        avatar: formData.avatar || `https://picsum.photos/seed/${formData.email}/100/100`
      }, true);
      
      const magicLink = `${window.location.origin}?invite=${newUser.id}`;
      setGeneratedLink(magicLink);
      setInviteStep('success');
      
      // Pass the data and link back to parent to trigger AI email drafting
      onInvite(formData, magicLink);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h3 className="text-xl font-bold">{inviteStep === 'form' ? 'Invite New Watcher' : 'Invitation Ready'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
            <X size={20} />
          </button>
        </div>

        {inviteStep === 'form' ? (
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-4 rounded-xl text-sm border border-red-400/20">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="text"
                    placeholder="e.g. John Doe"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition text-white"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="email"
                    placeholder="user@example.com"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition text-white"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">User Role</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'user' })}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition font-bold text-sm ${formData.role === 'user' ? 'bg-red-600 border-red-600 text-white' : 'bg-black/40 border-white/10 text-gray-400 hover:border-white/30'}`}
                  >
                    <UserIcon size={18} /> User
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'admin' })}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition font-bold text-sm ${formData.role === 'admin' ? 'bg-red-600 border-red-600 text-white' : 'bg-black/40 border-white/10 text-gray-400 hover:border-white/30'}`}
                  >
                    <Shield size={18} /> Admin
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <button 
                type="button" 
                onClick={onClose}
                className="flex-1 px-6 py-4 border border-white/10 rounded-xl font-bold hover:bg-white/5 transition text-white"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 px-6 py-4 bg-red-600 text-white rounded-xl font-black hover:bg-red-700 transition shadow-lg shadow-red-600/20 flex items-center justify-center gap-2"
              >
                <Send size={18} /> Generate Link
              </button>
            </div>
          </form>
        ) : (
          <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="text-center">
               <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check size={32} strokeWidth={3} />
               </div>
               <h4 className="text-2xl font-black mb-2">Invite Created!</h4>
               <p className="text-gray-400 text-sm">Share this magic link with <span className="text-white font-bold">{formData.name}</span> to grant them instant access.</p>
            </div>

            <div className="space-y-4">
               <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                  <div className="relative flex items-center gap-2 bg-black border border-white/10 rounded-xl p-4 font-mono text-xs overflow-hidden">
                    <LinkIcon className="text-gray-500 flex-shrink-0" size={16} />
                    <span className="text-gray-300 truncate flex-1">{generatedLink}</span>
                    <button 
                      onClick={copyToClipboard}
                      className={`ml-2 p-2 rounded-lg transition-all ${isCopied ? 'bg-green-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                    >
                      {isCopied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
               </div>

               <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest text-center">
                 This link will automatically activate the account upon first use.
               </p>
            </div>

            <button 
              onClick={onClose}
              className="w-full py-4 bg-white text-black font-black rounded-xl hover:bg-gray-200 transition shadow-xl"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InviteUserModal;
