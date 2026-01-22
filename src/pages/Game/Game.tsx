import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket';

// main Game component
export const Game = () => {
    const [searchParams] = useSearchParams();
    const roomId = searchParams.get('roomId');
    const userId = searchParams.get('userId');

    // socket hook
    const { players, roomPhase, roomStatus, startRound } = useSocket('http://localhost:3000');

    // host detection
    const [hostUserId, setHostUserId] = useState<string | null>(null);
    const isHost = userId === hostUserId;

    // fetch room details to get hostUserId
    useEffect(() => {
        if (!roomId) return;
        fetch(`http://localhost:3000/api/rooms/id/${roomId}`)
            .then(res => res.json())
            .then(room => setHostUserId(room.hostUserId))
            .catch(() => console.error('Impossible de récupérer la room'));
    }, [roomId]);

    // URL validation
    if (!roomId || !userId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-red-900/30 p-8">
                <p className="text-red-300">
                    ⚠️ URL invalide : il faut <code>roomId</code> et <code>userId</code>
                </p>
            </div>
        );
    }

    // render different phases
    const renderPhase = () => {
        switch (roomPhase) {
            case 'waiting':
                return (
                    <div className="text-center">
                        <p className="text-slate-400 text-lg">
                            En attente que l'hôte démarre la partie...
                        </p>
                        {isHost && (
                            <button
                                onClick={() => startRound(userId, roomId)}
                                className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition"
                            >
                                Démarrer la partie
                            </button>
                        )}

                        <p className="text-slate-400 mb-2">Room status: {roomStatus}</p>

                    </div>
                );

            case 'startGame':
                return (
                    <div className="text-center">
                        <p className="text-white text-2xl font-bold mb-4">Meme du tour ! 🎨</p>
                        {/* Ici tu peux afficher l'image ou le meme de départ */}
                        <div className="w-64 h-64 bg-slate-700 mx-auto rounded-xl flex items-center justify-center">
                            <span className="text-slate-300">[Meme à refaire]</span>
                        </div>
                        {isHost && <p className="mt-2 text-slate-400">Phase : startGame</p>}
                    </div>
                );

            case 'remakeMeme':
                return (
                    <div className="text-center">
                        <p className="text-white text-2xl font-bold mb-4">Remake ton meme ! 🖌️</p>
                        {/* meme placeholder */}
                        <div className="w-64 h-64 bg-slate-700 mx-auto rounded-xl flex items-center justify-center">
                            <span className="text-slate-300">[Zone de création]</span>
                        </div>
                        {isHost && <p className="mt-2 text-slate-400">Phase : remakeMeme</p>}
                    </div>
                );

            case 'ended':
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

            default:
                return <p>Chargement...</p>;
        }
    };

    return (
        <div className="min-h-screen p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center">
            <h1 className="text-4xl text-white font-bold mb-6">Game Page</h1>
            <p className="text-slate-400 mb-4">Room ID: {roomId}</p>
            <p className="text-slate-400 mb-8">User ID: {userId}</p>

            {renderPhase()}
        </div>
    );
};
