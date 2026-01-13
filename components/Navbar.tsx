
import React, { useState, useEffect } from 'react';
import { Search, Bell, Menu, User as UserIcon, LogOut, Settings, ShieldCheck, X, Sparkles } from 'lucide-react';
import { User } from '../types';

export type ViewState = 'home' | 'live' | 'categories' | 'popular' | 'list' | 'alphabetical' | 'category' | 'admin' | 'profile' | 'settings';

interface NavbarProps {
  onSearch: (query: string) => void;
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
  currentUser: User | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearch, currentView, onViewChange, currentUser, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdmin = currentUser?.email === 'siddusama25@gmail.com' || currentUser?.role === 'admin';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (view: ViewState) => {
    onViewChange(view);
    setIsMobileMenuOpen(false);
    setShowProfileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks: { label: string; view: ViewState }[] = [
    { label: 'Home', view: 'home' },
    { label: 'Live TV', view: 'live' },
    { label: 'Categories', view: 'categories' },
    { label: 'A-Z', view: 'alphabetical' },
    { label: 'My List', view: 'list' },
  ];

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-colors duration-500 px-4 md:px-12 py-4 flex items-center justify-between ${isScrolled || isMobileMenuOpen ? 'bg-[#141414]' : 'bg-transparent bg-gradient-to-b from-black/70 to-transparent'}`}>
        <div className="flex items-center gap-4 lg:gap-8">
          <Menu 
            size={28} 
            className="lg:hidden cursor-pointer hover:text-gray-300" 
            onClick={() => setIsMobileMenuOpen(true)}
          />
          <h1 
            onClick={() => handleLinkClick('home')}
            className="text-red-600 text-2xl md:text-3xl font-extrabold tracking-tighter font-poppins cursor-pointer select-none"
          >
            LUMINA
          </h1>
          <div className="hidden lg:flex gap-4 text-sm font-medium">
            {navLinks.map((link) => (
              <button
                key={link.view}
                onClick={() => handleLinkClick(link.view)}
                className={`hover:text-gray-300 transition ${currentView === link.view || (currentView === 'category' && link.view === 'categories') ? 'text-white font-bold' : 'text-gray-400'}`}
              >
                {link.label}
              </button>
            ))}
            {isAdmin && (
              <button
                onClick={() => handleLinkClick('admin')}
                className={`hover:text-red-400 flex items-center gap-1 transition ${currentView === 'admin' ? 'text-red-600 font-bold' : 'text-red-500/80 animate-pulse'}`}
              >
                <ShieldCheck size={16} /> Admin Panel
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4 text-white relative">
          <div className={`flex items-center transition-all duration-300 overflow-hidden ${showSearch ? 'width-expanded bg-black/40 border border-white/40 px-2' : 'w-8'}`}>
            <Search 
              size={24} 
              className="cursor-pointer flex-shrink-0" 
              onClick={() => setShowSearch(!showSearch)}
            />
            <input 
              autoFocus={showSearch}
              type="text" 
              placeholder="Titles, channels..."
              className={`bg-transparent border-none outline-none ml-2 text-sm w-full py-1 ${showSearch ? 'opacity-100' : 'opacity-0'}`}
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
          <style>{`
            .width-expanded { width: 10rem; }
            @media (min-width: 768px) { .width-expanded { width: 16rem; } }
          `}</style>
          
          <Bell size={24} className="hidden sm:block cursor-pointer hover:text-gray-300" />
          
          <div className="relative">
            <div 
              className={`w-8 h-8 rounded overflow-hidden cursor-pointer border-2 transition-all ${showProfileMenu ? 'border-white' : 'border-transparent hover:border-white'} ${isAdmin ? 'shadow-[0_0_10px_rgba(220,38,38,0.5)]' : ''}`}
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <img src={currentUser?.avatar || "https://picsum.photos/seed/user/32/32"} alt="Avatar" className="w-full h-full object-cover" />
            </div>

            {showProfileMenu && (
              <div className="absolute right-0 mt-4 w-64 bg-[#141414]/95 backdrop-blur-xl border border-white/10 shadow-2xl rounded-md overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-white/5">
                  <div className="relative">
                    <img src={currentUser?.avatar} className="w-10 h-10 rounded shadow-lg" alt="" />
                    {isAdmin && <Sparkles className="absolute -top-1 -right-1 text-yellow-500 w-4 h-4" />}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate flex items-center gap-1.5">
                      {currentUser?.name}
                      {isAdmin && <span className="text-[8px] bg-red-600 text-white px-1 rounded font-black">PRO</span>}
                    </p>
                    <p className="text-[10px] text-gray-500 truncate uppercase tracking-widest">{currentUser?.role}</p>
                  </div>
                </div>
                
                <div className="p-2">
                  <button 
                     onClick={() => handleLinkClick('profile')}
                     className="w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-white/10 rounded-md transition group"
                  >
                    <UserIcon size={18} className="text-gray-400 group-hover:text-white" /> 
                    <span>My Profile</span>
                  </button>
                  <button 
                     onClick={() => handleLinkClick('settings')}
                     className="w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-white/10 rounded-md transition group"
                  >
                    <Settings size={18} className="text-gray-400 group-hover:text-white" /> 
                    <span>Account Settings</span>
                  </button>
                  {isAdmin && (
                    <button 
                      onClick={() => handleLinkClick('admin')}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-red-600/10 rounded-md transition group text-red-500 font-bold"
                    >
                      <ShieldCheck size={18} className="text-red-500/80 group-hover:text-red-500" /> 
                      <span>Admin Dashboard</span>
                    </button>
                  )}
                </div>

                <div className="p-2 border-t border-white/10 text-center">
                  <button 
                    onClick={onLogout}
                    className="w-full py-2 text-xs font-bold hover:underline transition text-gray-400 hover:text-white"
                  >
                    Sign out of Lumina
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className={`fixed inset-0 z-[60] lg:hidden transition-all duration-300 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
        <div className={`absolute left-0 top-0 bottom-0 w-3/4 max-w-sm bg-[#141414] shadow-2xl border-r border-white/5 flex flex-col transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h1 className="text-red-600 text-2xl font-black font-poppins">LUMINA</h1>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 hover:bg-white/5 rounded-full">
              <X size={24} />
            </button>
          </div>
          
          <div className="flex-1 py-4 overflow-y-auto">
            {navLinks.map((link) => (
              <button
                key={link.view}
                onClick={() => handleLinkClick(link.view)}
                className={`w-full flex items-center px-6 py-4 text-lg font-bold transition ${currentView === link.view ? 'text-white bg-white/5 border-l-4 border-red-600 pl-5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                {link.label}
              </button>
            ))}
            
            <button
                onClick={() => handleLinkClick('profile')}
                className={`w-full flex items-center px-6 py-4 text-lg font-bold transition ${currentView === 'profile' ? 'text-white bg-white/5 border-l-4 border-red-600 pl-5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                <UserIcon className="mr-3" size={20} /> My Profile
            </button>

            <button
                onClick={() => handleLinkClick('settings')}
                className={`w-full flex items-center px-6 py-4 text-lg font-bold transition ${currentView === 'settings' ? 'text-white bg-white/5 border-l-4 border-red-600 pl-5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                <Settings className="mr-3" size={20} /> Account Settings
            </button>

            {isAdmin && (
              <button
                onClick={() => handleLinkClick('admin')}
                className={`w-full flex items-center gap-3 px-6 py-4 text-lg font-bold text-red-500 transition hover:bg-red-500/5 ${currentView === 'admin' ? 'bg-red-500/10 border-l-4 border-red-600 pl-5' : ''}`}
              >
                <ShieldCheck size={20} /> Admin Panel
              </button>
            )}
          </div>

          <div className="p-6 border-t border-white/5 text-gray-500">
             <div className="flex items-center gap-3 mb-6">
                <img src={currentUser?.avatar} className="w-12 h-12 rounded-lg" alt="" />
                <div className="overflow-hidden">
                   <p className="text-white font-bold truncate">{currentUser?.name}</p>
                   <p className="text-xs truncate">{currentUser?.email}</p>
                </div>
             </div>
             <button 
               onClick={onLogout}
               className="w-full py-3 rounded-xl border border-red-600/30 text-red-500 font-bold text-sm hover:bg-red-600/10 transition"
             >
               Sign out of Lumina
             </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
