import React from 'react';

interface WaitingProps {
  roomStatus: 'waiting' | 'playing' | 'finished';
  isHost: boolean;
  onStart: () => void;
}

export const Waiting: React.FC<WaitingProps> = ({ roomStatus, isHost, onStart }) => {
  return (
    <div className="text-center">
      <p className="text-slate-400 text-lg">
        Waiting for the host to launch the game...
      </p>

      {isHost && (
        <button
          onClick={onStart}
          className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition"
        >
          Start Round
        </button>
      )}

      <p className="text-slate-400 mb-2">Room status: {roomStatus}</p>
    </div>
  );
};
