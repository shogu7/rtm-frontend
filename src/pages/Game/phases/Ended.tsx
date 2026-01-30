import React from 'react';

interface EndedProps {
  players: { userId: string }[];
}

export const Ended: React.FC<EndedProps> = ({ players }) => {
  return (
    <div className="text-center">
      <p className="text-white text-2xl font-bold mb-4">La partie est terminée ! 🎉</p>

      <ul className="mt-4 space-y-2">
        {players.map(p => (
          <li key={p.userId} className="text-slate-200">{p.userId}</li>
        ))}
      </ul>
    </div>
  );
};
