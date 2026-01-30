import React from 'react';

interface RemakeMemeProps {
  roomId: string;
  userId: string;
  players: { userId: string }[];
  isHost: boolean;
}

export const RemakeMeme: React.FC<RemakeMemeProps> = ({ roomId, userId, players, isHost }) => {
  return (
    <div className="text-center">
      <p className="text-white text-2xl font-bold mb-4">Remake ton meme ! 🖌️</p>

      <div className="w-64 h-64 bg-slate-700 mx-auto rounded-xl flex items-center justify-center">
        <span className="text-slate-300">[Zone de création]</span>
      </div>

      <div className="mt-6 text-slate-300 text-sm space-y-1">
        <p>Room ID: <span className="text-slate-400">{roomId}</span></p>
        <p>User ID: <span className="text-slate-400">{userId}</span></p>
        <p>Joueurs: <span className="text-slate-400">{players.map(p => p.userId).join(', ')}</span></p>
        {isHost && <p className="text-slate-400">Host view</p>}
      </div>
    </div>
  );
};
