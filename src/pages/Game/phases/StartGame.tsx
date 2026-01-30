import React from 'react';

interface StartGameProps {
  isHost: boolean;
  meme: { id: number; videoUrl: string; title?: string | null } | null;
}

export const StartGame: React.FC<StartGameProps> = ({ isHost, meme }) => {
  return (
    <div className="text-center">
      <p className="text-white text-2xl font-bold mb-4">Meme you need to recreate ! 🎨</p>

      <div className="w-64 h-64 bg-slate-700 mx-auto rounded-xl flex items-center justify-center overflow-hidden">
        {!meme && <span className="text-slate-300">Loading meme…</span>}
        {meme && (
          <video
            src={meme.videoUrl}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {isHost && <p className="mt-2 text-slate-400">Phase : startGame</p>}
    </div>
  );
};
