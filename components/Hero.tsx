
import React from 'react';
import { Play, Info } from 'lucide-react';
import { Channel } from '../types';

interface HeroProps {
  channel: Channel | null;
  onPlay: (channel: Channel) => void;
}

const Hero: React.FC<HeroProps> = ({ channel, onPlay }) => {
  if (!channel) return <div className="h-[80vh] bg-zinc-900 animate-pulse"></div>;

  return (
    <div className="relative h-[80vh] w-full">
      <img 
        src={channel.logo} 
        alt={channel.name}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'brightness(0.7)' }}
      />
      
      {/* Gradients */}
      <div className="absolute inset-0 hero-vignette"></div>
      <div className="absolute inset-0 netflix-gradient"></div>

      {/* Content */}
      <div className="absolute top-[35%] left-4 md:left-12 max-w-2xl">
        <span className="inline-block px-2 py-1 bg-red-600 text-xs font-bold mb-4 rounded uppercase tracking-widest">Live Now</span>
        <h1 className="text-4xl md:text-7xl font-bold mb-4 font-poppins leading-tight drop-shadow-2xl">
          {channel.name}
        </h1>
        <p className="text-lg md:text-xl text-gray-200 mb-8 drop-shadow-md">
          Streaming live from {channel.country}. Experience global broadcasting in {channel.language} with premium quality. 
          Enjoy the latest updates, entertainment, and news directly from the source.
        </p>
        
        <div className="flex gap-4">
          <button 
            onClick={() => onPlay(channel)}
            className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded font-bold hover:bg-opacity-80 transition transform hover:scale-105"
          >
            <Play fill="black" size={24} /> Play
          </button>
          <button className="flex items-center gap-2 bg-zinc-500/50 text-white px-8 py-3 rounded font-bold hover:bg-zinc-500/70 transition">
            <Info size={24} /> More Info
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;
