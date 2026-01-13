
import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Channel } from '../types';
import ChannelCard from './ChannelCard';

interface ChannelRowProps {
  title: string;
  channels: Channel[];
  favorites: string[];
  onSelect: (channel: Channel) => void;
  onToggleFavorite: (channel: Channel) => void;
  onExploreAll?: () => void;
}

const ChannelRow: React.FC<ChannelRowProps> = ({ 
  title, 
  channels, 
  favorites, 
  onSelect, 
  onToggleFavorite,
  onExploreAll 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (channels.length === 0) return null;

  return (
    <div className="mb-8 relative group/row">
      <div className="flex items-center gap-4 px-4 md:px-12 mb-4">
        <h2 className="text-xl md:text-2xl font-bold hover:text-white transition cursor-default">
          {title}
        </h2>
        {onExploreAll && (
          <button 
            onClick={onExploreAll}
            className="text-sm font-normal text-blue-400 opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer hover:underline focus:outline-none"
          >
            Explore All
          </button>
        )}
      </div>

      <div className="relative overflow-visible">
        {/* Left Arrow */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-40 bg-black/60 w-12 hidden md:flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity hover:bg-black/80"
        >
          <ChevronLeft size={40} />
        </button>

        {/* Channels Container */}
        <div 
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto scrollbar-hide px-4 md:px-12 py-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {channels.map((channel) => (
            <ChannelCard 
              key={`${channel.id}-${channel.url}`}
              channel={channel}
              isFavorite={favorites.includes(channel.url)}
              onSelect={onSelect}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>

        {/* Right Arrow */}
        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-40 bg-black/60 w-12 hidden md:flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity hover:bg-black/80"
        >
          <ChevronRight size={40} />
        </button>
      </div>
    </div>
  );
};

export default ChannelRow;
