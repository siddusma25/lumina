
import React, { useState } from 'react';
import { Mail, ArrowRight, Loader2, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";

interface LoginProps {
  onLogin: (email: string, method: 'email' | 'google', profileData?: { name?: string; avatar?: string }) => void;
  isLoading: boolean;
}

// User-provided Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCqUOEXQ7wu6srXcJqt0HTcdR_2qQFbxV8",
  authDomain: "lumina-bff39.firebaseapp.com",
  projectId: "lumina-bff39",
  storageBucket: "lumina-bff39.firebasestorage.app",
  messagingSenderId: "493420928824",
  appId: "1:493420928824:web:9a6f6d601ee334f7376bcd",
  measurementId: "G-E8JZX1LG9S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const ADMIN_EMAIL = 'siddusama25@gmail.com';

const Login: React.FC<LoginProps> = ({ onLogin, isLoading }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isFirebaseLoading, setIsFirebaseLoading] = useState(false);

  const handleFirebaseGoogleLogin = async () => {
    setIsFirebaseLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      if (user.email) {
        onLogin(user.email, 'google', {
          name: user.displayName || undefined,
          avatar: user.photoURL || undefined
        });
      }
    } catch (err: any) {
      console.error("Firebase Auth Error:", err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Login cancelled. Please try again.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('Domain not authorized. Please add this origin to Firebase Console.');
      } else {
        setError('Google Login failed. Please check your connection.');
      }
    } finally {
      setIsFirebaseLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setError('Admin access is restricted to Google Identity verification only.');
      return;
    }
    onLogin(email, 'email');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-black overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=2000&auto=format&fit=crop" 
          className="w-full h-full object-cover opacity-30 grayscale"
          alt="Netflix Background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black"></div>
      </div>

      <div className="relative z-10 w-full max-w-md bg-black/60 backdrop-blur-2xl p-8 md:p-12 rounded-3xl border border-white/10 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-red-600 text-5xl font-black tracking-tighter mb-4 font-poppins">LUMINA</h1>
          <h2 className="text-2xl font-bold mb-2">Unlimited Live TV, Anywhere</h2>
          <p className="text-gray-400">Sign in to start watching global IPTV channels.</p>
        </div>

        <div className="space-y-6">
          {/* Header Badge for Security */}
          <div className="p-4 bg-red-600/10 rounded-2xl border border-red-600/20 mb-4 flex items-center gap-3">
             <ShieldCheck size={24} className="text-red-600 flex-shrink-0" />
             <div className="flex-1">
                <div className="text-[10px] uppercase font-black text-red-500 tracking-widest">Identity Verification</div>
                <div className="text-[11px] text-gray-300 font-bold">Admin: Secure Google Auth Mandatory</div>
             </div>
          </div>
          
          <div className="space-y-3">
             <button 
               onClick={handleFirebaseGoogleLogin}
               disabled={isLoading || isFirebaseLoading}
               className="w-full h-12 bg-white text-black font-bold rounded-full flex items-center justify-center gap-3 hover:bg-gray-200 transition shadow-lg disabled:opacity-50"
             >
               {isFirebaseLoading ? (
                 <Loader2 className="animate-spin" size={20} />
               ) : (
                 <>
                   <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="Google" />
                   Continue with Google
                 </>
               )}
             </button>

             <p className="text-[10px] text-center text-gray-500 font-bold uppercase tracking-widest">
                Login instantly for a verified Watcher badge
             </p>
          </div>
          
          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">or legacy login</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input 
                  type="email"
                  placeholder="Email address"
                  className={`w-full bg-white/5 border ${error ? 'border-red-600' : 'border-white/10'} rounded-xl py-4 pl-12 pr-4 outline-none focus:bg-white/10 focus:border-red-600 transition-all text-lg`}
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                />
              </div>
              {error && <p className="text-red-500 text-xs px-1 flex items-center gap-1 font-bold animate-pulse"><ShieldAlert size={12} /> {error}</p>}
            </div>

            <button 
              type="submit"
              disabled={isLoading || isFirebaseLoading}
              className="w-full bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : <>Access Watcher Profile <ArrowRight size={20} /></>}
            </button>
          </form>
        </div>

        <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
          <div className="flex items-start gap-3 bg-zinc-900/50 p-4 rounded-xl border border-white/5">
             <Sparkles className="text-yellow-500 flex-shrink-0" size={20} />
             <p className="text-[10px] text-gray-400 leading-relaxed uppercase tracking-tighter font-bold">
               Watcher Signup: Users authenticating via Google receive enhanced platform features. Admin sessions strictly limited to 1 hour.
             </p>
          </div>
          
          <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
             <label className="flex items-center gap-2 cursor-pointer">
               <input type="checkbox" className="accent-red-600" defaultChecked /> Remember me
             </label>
             <button className="hover:underline">Contact System Admin</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
