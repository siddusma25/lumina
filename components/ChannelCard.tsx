
import React from 'react';
import { Play, Plus, Check, Info } from 'lucide-react';
import { Channel } from '../types';

interface ChannelCardProps {
  channel: Channel;
  isFavorite: boolean;
  onSelect: (channel: Channel) => void;
  onToggleFavorite: (channel: Channel) => void;
}

const ChannelCard: React.FC<ChannelCardProps> = ({ channel, isFavorite, onSelect, onToggleFavorite }) => {
  return (
    <div className="flex-shrink-0 w-40 md:w-64 group/card relative">
      {/* Thumbnail */}
      <div 
        onClick={() => onSelect(channel)}
        className="aspect-video bg-zinc-900 rounded-md overflow-hidden cursor-pointer relative transition-all duration-300 group-hover/card:scale-110 group-hover/card:z-50 shadow-lg"
      >
        <img 
          src={channel.logo} 
          alt={channel.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1594908900066-3f47337549d8?q=80&w=400&auto=format&fit=crop`;
          }}
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/card:opacity-100 transition-opacity flex flex-col justify-end p-2 md:p-4">
          <div className="flex gap-2 mb-2">
            <button 
              onClick={(e) => { e.stopPropagation(); onSelect(channel); }}
              className="bg-white p-1 md:p-2 rounded-full hover:bg-gray-200 transition"
            >
              <Play fill="black" size={16} className="md:w-5 md:h-5 text-black" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(channel); }}
              className="border-2 border-gray-400 p-1 md:p-2 rounded-full hover:border-white transition"
              title={isFavorite ? "Remove from My List" : "Add to My List"}
            >
              {isFavorite ? <Check size={16} className="md:w-5 md:h-5" /> : <Plus size={16} className="md:w-5 md:h-5" />}
            </button>
          </div>
          <p className="text-[10px] md:text-sm font-bold truncate drop-shadow-md">{channel.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[8px] md:text-[10px] text-green-500 font-bold">98% Match</span>
            <span className="text-[8px] md:text-[10px] border border-gray-500 px-1 rounded text-gray-300 uppercase">{channel.country}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChannelCard;
