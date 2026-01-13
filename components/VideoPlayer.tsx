
import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { X, Maximize, Minimize, Volume2, VolumeX, Play, Pause } from 'lucide-react';

interface VideoPlayerProps {
  url: string;
  onClose: () => void;
  title: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ url, onClose, title }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let hls: Hls;

    if (videoRef.current) {
      if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        hls.loadSource(url);
        hls.attachMedia(videoRef.current);
        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            setError("Unable to load channel stream. It might be offline.");
          }
        });
      } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
        videoRef.current.src = url;
      } else {
        setError("Your browser does not support HLS playback.");
      }
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [url]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center group overflow-hidden">
      {error ? (
        <div className="text-center p-8">
          <p className="text-red-500 text-xl mb-4 font-bold">{error}</p>
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-white text-black rounded font-bold hover:bg-opacity-80 transition"
          >
            Go Back
          </button>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            className="w-full h-full object-contain pointer-events-none"
            autoPlay 
            playsInline
          />
          
          {/* Overlay Controls */}
          <div className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
            {/* Header */}
            <div className="p-6 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center">
              <h2 className="text-2xl font-bold">{title}</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
                <X size={32} />
              </button>
            </div>

            {/* Centered Play/Pause on click */}
            <div className="flex-1 cursor-pointer" onClick={togglePlay}></div>

            {/* Footer Controls */}
            <div className="p-8 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex items-center gap-6">
                <button onClick={togglePlay} className="hover:scale-110 transition">
                  {isPlaying ? <Pause fill="white" size={32} /> : <Play fill="white" size={32} />}
                </button>
                <button onClick={toggleMute} className="hover:scale-110 transition">
                  {isMuted ? <VolumeX size={32} /> : <Volume2 size={32} />}
                </button>
                <div className="flex-1"></div>
                <button onClick={() => videoRef.current?.requestFullscreen()} className="hover:scale-110 transition">
                  <Maximize size={28} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VideoPlayer;
