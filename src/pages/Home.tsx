import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

export const Home = () => {
  const navigate = useNavigate();

  const [userId, setUserId] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');

  // Create a new room function
  const createRoom = async () => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostUserId: userId, maxPlayers: 6 }),
      });

      const room = await res.json();
      navigate(`/room?roomId=${room.roomId}&userId=${userId}`);
    } catch {
      setError('Cannot create the room');
    }
  };

  // Join the room function with the given code
  const joinWithCode = async () => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/rooms/code/${roomCode}`);
      if (!res.ok) throw new Error();

      const room = await res.json();
      navigate(`/room?roomId=${room.roomId}&userId=${userId}`);
    } catch {
      setError('Invalid room code');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 tracking-tight">
            Remake The Meme
          </h1>
          <p className="text-slate-300 text-xl font-light">
            Reproduce viral memes with friends!
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl shadow-2xl p-10 space-y-8">
          {/* User ID Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Pseudo
            </label>
            <input
              type="text"
              placeholder="Enter your pseudo..."
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full px-5 py-4 bg-slate-900/50 border border-slate-600 text-white placeholder-slate-500 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
            />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-800/50 text-slate-400 font-medium">
                Select an option
              </span>
            </div>
          </div>

          {/* Create Room Button */}
          <button
            onClick={createRoom}
            disabled={!userId}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-indigo-500/50 hover:scale-[1.02] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none"
          >
            Create a new room
          </button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-800/50 text-slate-400 font-medium">
                or
              </span>
            </div>
          </div>

          {/* Join Room Section */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-300">
              Room Code
            </label>
            <input
              type="text"
              placeholder="XXXXXX"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full px-5 py-4 bg-slate-900/50 border border-slate-600 text-white placeholder-slate-500 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none transition-all uppercase tracking-widest text-center text-2xl font-bold"
              maxLength={6}
            />
            <button
              onClick={joinWithCode}
              disabled={!userId || !roomCode}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-purple-500/50 hover:scale-[1.02] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none"
            >
              Join Room
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-900/30 border border-red-500/50 p-4 rounded-xl">
              <p className="text-red-300 font-medium">⚠️ {error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-slate-400 text-sm mt-8">
          Ready to become the meme king? (;-;)
        </p>
      </div>
    </div>
  );
};