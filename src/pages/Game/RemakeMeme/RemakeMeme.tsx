import React from 'react';

interface RemakeMemeProps {
    roomId: string;
    userId: string;
    players: { userId: string }[];
}

export const RemakeMeme: React.FC<RemakeMemeProps> = ({ roomId, userId, players }) => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white p-8">
            <h1 className="text-4xl font-bold mb-6">Phase Remake du meme ✏️</h1>
            <p>Room ID: {roomId}</p>
            <p>User ID: {userId}</p>
            <p>Joueurs connectés: {players.map(p => p.userId).join(', ')}</p>

            <div className="mt-8 bg-slate-800/50 p-6 rounded-xl">
                <p>Ici les joueurs pourront recréer le meme.</p>
            </div>
        </div>
    );
};
