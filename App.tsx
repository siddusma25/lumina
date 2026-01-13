
import React, { useState, useEffect, useMemo } from 'react';
import Navbar, { ViewState } from './components/Navbar';
import Hero from './components/Hero';
import ChannelRow from './components/ChannelRow';
import ChannelCard from './components/ChannelCard';
import VideoPlayer from './components/VideoPlayer';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel.tsx';
import { fetchIPTVChannels } from './services/iptvService';
import { userService } from './services/userService';
import { emailService } from './services/emailService';
import { Channel, User } from './types';
import { 
  Loader2, ChevronLeft, Shield, 
  CreditCard, Globe, Lock, PlayCircle, Clock, Heart, Trash2, Camera, X, Check, Link as LinkIcon, Sparkles,
  Settings
} from 'lucide-react';

const ADMIN_EMAIL = 'siddusama25@gmail.com';
const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 Hour in milliseconds

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop'
];

const App: React.FC = () => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [activationMsg, setActivationMsg] = useState<string | null>(null);
  
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lumina_auth');
    if (saved) {
      const { user, issuedAt } = JSON.parse(saved);
      // Check if session has expired (1 hour)
      if (Date.now() - issuedAt > SESSION_TIMEOUT) {
        localStorage.removeItem('lumina_auth');
        return null;
      }
      return user;
    }
    return null;
  });

  const [users, setUsers] = useState<User[]>([]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('lumina_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [recent, setRecent] = useState<string[]>(() => {
    const saved = localStorage.getItem('lumina_recent');
    return saved ? JSON.parse(saved) : [];
  });

  // Session Monitor: Auto logout after 1 hour of inactivity/session time
  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem('lumina_auth');
      if (saved) {
        const { issuedAt } = JSON.parse(saved);
        if (Date.now() - issuedAt > SESSION_TIMEOUT) {
          handleLogout();
          alert("Your admin session has expired for security. Please log in again.");
        }
      }
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [currentUser]);

  // Handle Invitation Link Logic
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteId = params.get('invite');

    if (inviteId) {
      const invitee = userService.getUserById(inviteId);
      if (invitee && invitee.status === 'pending') {
        setAuthLoading(true);
        window.history.replaceState({}, document.title, "/");
        
        setTimeout(() => {
          userService.updateUser(inviteId, { status: 'active' });
          const activatedUser = userService.getUserById(inviteId);
          if (activatedUser) {
            setCurrentUser(activatedUser);
            // Save initial session timestamp
            localStorage.setItem('lumina_auth', JSON.stringify({
              user: activatedUser,
              issuedAt: Date.now()
            }));
            setActivationMsg(`Welcome, ${activatedUser.name}! Your premium account is now active.`);
            setTimeout(() => setActivationMsg(null), 5000);
          }
          setAuthLoading(false);
        }, 1500);
      }
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const data = await fetchIPTVChannels();
      const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));
      setChannels(sorted);
      setUsers(userService.getUsers());
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (currentUser) {
      const freshUser = users.find(u => u.id === currentUser.id);
      if (freshUser && freshUser.status === 'banned') {
        handleLogout();
        alert("ACCESS DENIED: Your account has been permanently suspended.");
      }
    }
  }, [users, currentUser]);

  useEffect(() => {
    localStorage.setItem('lumina_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('lumina_recent', JSON.stringify(recent));
  }, [recent]);

  // Handle Login with Session Tracking
  const handleLogin = (email: string, method: 'email' | 'google', profileData?: { name?: string; avatar?: string }) => {
    setAuthLoading(true);
    const normalizedEmail = email.toLowerCase();
    
    setTimeout(() => {
      // Security Check: If trying to access admin account without Google, block it
      if (normalizedEmail === ADMIN_EMAIL.toLowerCase() && method !== 'google') {
        alert("SECURITY ALERT: Admin access is restricted to Google Authentication only.");
        setAuthLoading(false);
        return;
      }

      // Sync with service and update local state
      const user = userService.addUser({
        email: normalizedEmail,
        name: profileData?.name || email.split('@')[0],
        avatar: profileData?.avatar || `https://picsum.photos/seed/${email}/100/100`,
        role: normalizedEmail === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user',
        authMethod: method,
      });
      
      setUsers(userService.getUsers());

      if (user.status === 'banned') {
        alert("ACCESS DENIED: Your account is suspended.");
        setAuthLoading(false);
        return;
      }

      if (user.status === 'pending') {
        userService.updateUser(user.id, { status: 'active' });
        user.status = 'active';
      }

      setCurrentUser(user);
      localStorage.setItem('lumina_auth', JSON.stringify({
        user: user,
        issuedAt: Date.now()
      }));
      setAuthLoading(false);
    }, 1000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('lumina_auth');
    setCurrentView('home');
  };

  const handleUpdateUser = (userId: string, updates: Partial<User>) => {
    try {
      const updated = userService.updateUser(userId, updates);
      setUsers(updated);
      if (currentUser?.id === userId) {
        const fresh = { ...currentUser, ...updates };
        setCurrentUser(fresh);
        localStorage.setItem('lumina_auth', JSON.stringify({
          user: fresh,
          issuedAt: Date.now() // Refresh session on update
        }));
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDeleteUser = (userId: string) => {
    try {
      const updated = userService.deleteUser(userId);
      setUsers(updated);
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleInviteUser = (data: Omit<User, 'id' | 'createdAt' | 'status'>) => {
    userService.addUser(data, true);
    setUsers(userService.getUsers());
  };

  const toggleFavorite = (channel: Channel) => {
    setFavorites(prev => 
      prev.includes(channel.url) 
        ? prev.filter(url => url !== channel.url) 
        : [channel.url, ...prev]
    );
  };

  const handlePlayChannel = (channel: Channel) => {
    setSelectedChannel(channel);
    setRecent(prev => {
      const filtered = prev.filter(url => url !== channel.url);
      return [channel.url, ...filtered].slice(0, 15);
    });
  };

  const filteredChannels = useMemo(() => {
    if (!searchQuery) return [];
    return channels.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.group.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.country.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 100);
  }, [channels, searchQuery]);

  const alphabeticalChannels = useMemo(() => {
    if (selectedLetter === '#') {
      return channels.filter(c => /^\d/.test(c.name));
    }
    return channels.filter(c => c.name.toUpperCase().startsWith(selectedLetter));
  }, [channels, selectedLetter]);

  const categoryChannels = useMemo(() => {
    if (!selectedCategory) return [];
    return channels.filter(c => 
      c.group.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      c.country.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [channels, selectedCategory]);

  const favoriteChannels = useMemo(() => 
    channels.filter(c => favorites.includes(c.url)), 
  [channels, favorites]);

  const recentChannels = useMemo(() => 
    recent.map(url => channels.find(c => c.url === url)).filter(Boolean) as Channel[],
  [channels, recent]);

  const categorizedData = useMemo(() => {
    const groups = ['News', 'Movies', 'Sports', 'Music', 'Documentary', 'Education', 'Kids'];
    return groups.map(group => ({
      title: group,
      channels: channels.filter(c => c.group.toLowerCase().includes(group.toLowerCase())).slice(0, 20)
    })).filter(cat => cat.channels.length > 0);
  }, [channels]);

  const featuredChannel = useMemo(() => {
    if (favoriteChannels.length > 0 && Math.random() > 0.8) return favoriteChannels[0];
    if (channels.length === 0) return null;
    return channels[Math.floor(Math.random() * channels.length)];
  }, [channels, favoriteChannels]);

  const handleExploreAll = (type: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearchQuery('');
    if (type === 'list') {
      setCurrentView('list');
    } else if (type === 'live') {
      setCurrentView('live');
    } else if (type === 'categories') {
      setCurrentView('categories');
    } else if (type === 'A-Z' || type === 'alphabetical') {
      setCurrentView('alphabetical');
    } else {
      setSelectedCategory(type);
      setCurrentView('category');
    }
  };

  const renderContent = () => {
    if (searchQuery) {
      return (
        <div className="pt-24 px-4 md:px-12 min-h-screen">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-12">
            {filteredChannels.map(channel => (
              <ChannelCard 
                key={channel.id + channel.url}
                channel={channel}
                isFavorite={favorites.includes(channel.url)}
                onSelect={handlePlayChannel}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </div>
      );
    }

    switch (currentView) {
      case 'profile':
        return (
          <div className="pt-32 px-4 md:px-12 min-h-screen max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row items-center gap-12 mb-16 border-b border-white/10 pb-16">
              <div 
                className="relative group cursor-pointer"
                onClick={() => setIsAvatarModalOpen(true)}
              >
                <img 
                  src={currentUser?.avatar} 
                  className={`w-48 h-48 rounded-2xl shadow-2xl border-4 transition-all object-cover ${currentUser?.role === 'admin' ? 'border-red-600' : 'border-white/5 group-hover:border-red-600'}`} 
                  alt="" 
                />
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                   <Camera className="text-white mb-2" />
                   <p className="text-white font-bold text-sm">Edit Avatar</p>
                </div>
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                  <h2 className="text-5xl font-black tracking-tight flex items-center gap-4">
                    {currentUser?.name}
                    {currentUser?.role === 'admin' && <Sparkles className="text-yellow-500" size={32} />}
                  </h2>
                </div>
                <p className="text-gray-400 text-lg mb-6">{currentUser?.email}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <span className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 ${currentUser?.role === 'admin' ? 'bg-gradient-to-r from-red-600 to-red-800 text-white border border-red-400/30' : 'bg-red-600 text-white'}`}>
                    <Shield size={16} /> Lumina {currentUser?.role === 'admin' ? 'Supreme Admin' : 'Premium'}
                  </span>
                  <span className="px-4 py-2 bg-zinc-800 text-gray-300 rounded-lg font-bold text-sm flex items-center gap-2 uppercase tracking-tighter">
                    Status: {currentUser?.status}
                  </span>
                  {currentUser?.authMethod === 'google' && (
                    <span className="px-4 py-2 bg-blue-600/10 text-blue-400 border border-blue-400/20 rounded-lg font-bold text-sm flex items-center gap-2">
                      <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-4 h-4" /> Google Verified
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
               <div className="bg-zinc-900/40 p-8 rounded-3xl border border-white/5 flex flex-col items-center group hover:bg-zinc-900/60 transition-colors">
                  <Heart className="text-red-600 mb-4 group-hover:scale-110 transition-transform" size={32} />
                  <p className="text-4xl font-black mb-1">{favorites.length}</p>
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Favorite Channels</p>
               </div>
               <div className="bg-zinc-900/40 p-8 rounded-3xl border border-white/5 flex flex-col items-center group hover:bg-zinc-900/60 transition-colors">
                  <PlayCircle className="text-blue-500 mb-4 group-hover:scale-110 transition-transform" size={32} />
                  <p className="text-4xl font-black mb-1">{recent.length}</p>
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Recently Watched</p>
               </div>
               <div className="bg-zinc-900/40 p-8 rounded-3xl border border-white/5 flex flex-col items-center group hover:bg-zinc-900/60 transition-colors">
                  <Clock className="text-green-500 mb-4 group-hover:scale-110 transition-transform" size={32} />
                  <p className="text-4xl font-black mb-1">{Math.floor(recent.length * 12.5)}m</p>
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Total Air Time</p>
               </div>
            </div>

            <div className="mb-20">
               <h3 className="text-2xl font-bold mb-6 flex items-center gap-3"><Heart /> Quick Access Favorites</h3>
               {favoriteChannels.length > 0 ? (
                 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {favoriteChannels.slice(0, 5).map(c => (
                      <ChannelCard key={c.id} channel={c} isFavorite={true} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />
                    ))}
                 </div>
               ) : (
                 <p className="text-gray-500 italic bg-white/5 p-8 rounded-2xl border border-dashed border-white/10 text-center">
                   No favorites yet. Explore the library to add channels.
                 </p>
               )}
            </div>

            {isAvatarModalOpen && (
              <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setIsAvatarModalOpen(false)}></div>
                <div className="relative w-full max-w-xl bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <h3 className="text-xl font-bold flex items-center gap-2"><Camera className="text-red-600" /> Select Profile Icon</h3>
                    <button onClick={() => setIsAvatarModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition"><X size={24} /></button>
                  </div>
                  <div className="p-8">
                    <p className="text-gray-400 text-sm mb-6">Choose a premium identity or provide a custom link.</p>
                    <div className="grid grid-cols-4 gap-4 mb-8">
                      {PRESET_AVATARS.map((url, idx) => (
                        <button 
                          key={idx}
                          onClick={() => {
                            handleUpdateUser(currentUser!.id, { avatar: url });
                            setIsAvatarModalOpen(false);
                          }}
                          className={`relative aspect-square rounded-xl overflow-hidden border-4 transition-all hover:scale-105 active:scale-95 ${currentUser?.avatar === url ? 'border-red-600' : 'border-transparent'}`}
                        >
                          <img src={url} className="w-full h-full object-cover" alt="" />
                          {currentUser?.avatar === url && (
                            <div className="absolute inset-0 bg-red-600/20 flex items-center justify-center">
                              <Check className="text-white" size={24} strokeWidth={3} />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase text-gray-500">
                        <LinkIcon size={14} /> Custom Avatar URL
                      </div>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="https://example.com/image.png"
                          className="flex-1 bg-black/40 border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-red-600 transition"
                          value={customAvatarUrl}
                          onChange={(e) => setCustomAvatarUrl(e.target.value)}
                        />
                        <button 
                          disabled={!customAvatarUrl}
                          onClick={() => {
                            handleUpdateUser(currentUser!.id, { avatar: customAvatarUrl });
                            setIsAvatarModalOpen(false);
                          }}
                          className="bg-white text-black px-6 rounded-xl font-bold hover:bg-gray-200 transition disabled:opacity-50"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'settings':
        const config = emailService.getConfig();
        return (
          <div className="pt-32 px-4 md:px-12 min-h-screen max-w-4xl mx-auto animate-in fade-in duration-500">
            <h2 className="text-4xl font-black mb-12 flex items-center gap-4"><Settings size={32} /> Account Hub</h2>
            
            <div className="space-y-6">
               <div className="bg-zinc-900/40 rounded-3xl border border-white/5 p-8 flex items-center justify-between group hover:bg-zinc-900/60 transition-colors">
                  <div className="flex items-center gap-6">
                    <div className="p-4 bg-red-600/10 rounded-2xl text-red-600">
                      <CreditCard size={28} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Membership Status</h4>
                      <p className="text-gray-400 text-sm">You are currently on the <span className="text-white font-bold underline">Lumina Premium Lifetime</span> plan.</p>
                    </div>
                  </div>
                  <button className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition shadow-lg">Manage</button>
               </div>

               <div className="bg-zinc-900/40 rounded-3xl border border-white/5 p-8 flex items-center justify-between group hover:bg-zinc-900/60 transition-colors">
                  <div className="flex items-center gap-6">
                    <div className={`p-4 rounded-2xl ${config?.lastConnected ? 'bg-green-600/10 text-green-600' : 'bg-red-600/10 text-red-600'}`}>
                      <Globe size={28} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Communication Relay</h4>
                      <p className="text-gray-400 text-sm">
                        {config?.lastConnected 
                          ? `Authenticated via ${config.fromName} (${config.serviceId})` 
                          : 'No gateway configured. Please check Admin settings.'}
                      </p>
                    </div>
                  </div>
                  {currentUser?.role === 'admin' && (
                    <button onClick={() => setCurrentView('admin')} className="text-gray-400 hover:text-white transition font-bold text-sm underline decoration-red-600/50 underline-offset-4">Configure</button>
                  )}
               </div>

               <div className="bg-zinc-900/40 rounded-3xl border border-white/5 p-8">
                  <h4 className="font-bold text-lg mb-6 flex items-center gap-2 text-white/90"><Lock size={20} /> Security & Privacy</h4>
                  <div className="space-y-4">
                     <div className="flex items-center justify-between p-5 bg-black/40 rounded-2xl border border-white/5 hover:border-white/20 transition-colors">
                        <div>
                          <p className="font-bold text-sm">2-Step Verification</p>
                          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Enhanced Security Off</p>
                        </div>
                        <div className="w-12 h-6 bg-zinc-800 rounded-full relative cursor-pointer">
                           <div className="absolute left-1 top-1 w-4 h-4 bg-zinc-500 rounded-full"></div>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="pt-12 text-center">
                  <button onClick={handleLogout} className="flex items-center gap-2 mx-auto text-red-600 hover:bg-red-600/10 px-8 py-4 rounded-xl transition font-bold border border-red-600/20">
                    <Trash2 size={18} /> Delete Account Permanently
                  </button>
               </div>
            </div>
          </div>
        );

      case 'admin':
        return (
           <AdminPanel 
             users={users} 
             onUpdateUser={handleUpdateUser} 
             onDeleteUser={handleDeleteUser} 
             onInviteUser={handleInviteUser}
           />
        );

      case 'category':
        return (
          <div className="pt-24 px-4 md:px-12 min-h-screen">
            <button onClick={() => setCurrentView('home')} className="flex items-center gap-2 text-gray-400 hover:text-white transition mb-6"><ChevronLeft size={20} /> Back to Home</button>
            <h2 className="text-3xl font-bold mb-8">{selectedCategory}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-12">
              {categoryChannels.map(channel => (
                <ChannelCard key={channel.id + channel.url} channel={channel} isFavorite={favorites.includes(channel.url)} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </div>
        );

      case 'alphabetical':
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split("");
        return (
          <div className="pt-24 px-4 md:px-12 min-h-screen">
            <div className="flex flex-wrap gap-2 mb-8 sticky top-20 z-40 bg-[#141414] py-4 border-b border-white/10">
              {alphabet.map(letter => (
                <button key={letter} onClick={() => setSelectedLetter(letter)} className={`w-8 h-8 rounded flex items-center justify-center font-bold transition-all ${selectedLetter === letter ? 'bg-red-600 text-white scale-110 shadow-lg' : 'bg-zinc-800 text-gray-400 hover:bg-zinc-700'}`}>{letter}</button>
              ))}
            </div>
            <h2 className="text-3xl font-bold mb-8">Browse A-Z: {selectedLetter}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-12">
              {alphabeticalChannels.map(channel => (
                <ChannelCard key={channel.id + channel.url} channel={channel} isFavorite={favorites.includes(channel.url)} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </div>
        );

      case 'list':
        return (
          <div className="pt-24 px-4 md:px-12 min-h-screen">
            <h2 className="text-3xl font-bold mb-8">My List</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-12">
              {favoriteChannels.map(channel => (
                <ChannelCard key={channel.id + channel.url} channel={channel} isFavorite={favorites.includes(channel.url)} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </div>
        );

      case 'home':
      default:
        return (
          <>
            <Hero channel={featuredChannel} onPlay={handlePlayChannel} />
            <div className="-mt-32 relative z-10 space-y-8">
              {recentChannels.length > 0 && <ChannelRow title="Continue Watching" channels={recentChannels} favorites={favorites} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />}
              {favoriteChannels.length > 0 && <ChannelRow title="My List" onExploreAll={() => handleExploreAll('list')} channels={favoriteChannels} favorites={favorites} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />}
              {categorizedData.map((cat) => <ChannelRow key={cat.title} title={cat.title} onExploreAll={() => handleExploreAll(cat.title)} channels={cat.channels} favorites={favorites} onSelect={handlePlayChannel} onToggleFavorite={toggleFavorite} />)}
            </div>
          </>
        );
    }
  };

  if (!currentUser) return (
    <>
      {activationMsg && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] bg-white text-black px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4">
          <Sparkles className="text-red-600" />
          <span className="font-bold text-sm">{activationMsg}</span>
        </div>
      )}
      <Login onLogin={handleLogin} isLoading={authLoading} />
    </>
  );

  if (loading) {
    return (
      <div className="h-screen bg-[#141414] flex flex-col items-center justify-center text-red-600">
        <Loader2 className="animate-spin mb-4" size={64} />
        <h1 className="text-2xl font-bold font-poppins tracking-widest animate-pulse">LUMINA</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden selection:bg-red-600 selection:text-white">
      {activationMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] bg-white text-black px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4">
          <Sparkles className="text-red-600" />
          <span className="font-bold text-sm">{activationMsg}</span>
        </div>
      )}
      <Navbar 
        onSearch={setSearchQuery} 
        currentView={currentView} 
        currentUser={currentUser}
        onLogout={handleLogout}
        onViewChange={(v) => {
          setSearchQuery('');
          setSelectedCategory(null);
          setCurrentView(v);
        }} 
      />
      {renderContent()}
      {selectedChannel && <VideoPlayer url={selectedChannel.url} title={selectedChannel.name} onClose={() => setSelectedChannel(null)} />}
      <footer className="mt-32 px-4 md:px-12 py-16 border-t border-white/5 text-gray-500 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <h1 className="text-red-600 text-2xl font-black tracking-tighter cursor-pointer" onClick={() => setCurrentView('home')}>LUMINA</h1>
          <p>© 2024 Lumina IPTV. Your Premium Entertainment Portal.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
