import React from 'react';

interface StartGameProps {
    roomId: string;
    userId: string;
    players: { userId: string }[];
}

export const StartGame: React.FC<StartGameProps> = ({ roomId, userId, players }) => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white p-8">
            <h1 className="text-4xl font-bold mb-6">Présentation du meme 🎬</h1>
            <p className="mb-4">Room ID: {roomId}</p>
            <p className="mb-4">User ID: {userId}</p>
            <p className="mb-4">Nombre de joueurs: {players.length}</p>

            <div className="mt-8 bg-slate-800/50 p-6 rounded-xl">
                <p>Affiche ici le meme pour tous les joueurs...</p>
            </div>
        </div>
    );
};
