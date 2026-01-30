import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket';

// import phase components
import { Waiting } from './phases/Waiting';
import { StartGame } from './phases/StartGame';
import { RemakeMeme } from './phases/RemakeMeme';
import { Ended } from './phases/Ended';

// main Game component
export const Game = () => {
    const [searchParams] = useSearchParams();
    const roomId = searchParams.get('roomId');
    const userId = searchParams.get('userId');

    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

    // socket hook
    const { players, roomPhase, roomStatus, startRound, joinRoom, currentMeme } = useSocket(API_BASE);

    // host detection
    const [hostUserId, setHostUserId] = useState<string | null>(null);
    const isHost = userId === hostUserId;

    // join socket room on page load
    const hasJoinedRef = useRef(false);
    useEffect(() => {
        if (roomId && userId && !hasJoinedRef.current) {
            joinRoom(userId, roomId);
            hasJoinedRef.current = true;
        }
    }, [roomId, userId, joinRoom]);

    // fetch room details to get hostUserId
    useEffect(() => {
        if (!roomId) return;
        fetch(`${API_BASE}/api/rooms/id/${roomId}`)
            .then(res => res.json())
            .then(room => setHostUserId(room.hostUserId))
            .catch(() => console.error('Impossible de récupérer la room'));
    }, [roomId, API_BASE]);

    // URL validation
    if (!roomId || !userId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-red-900/30 p-8">
                <p className="text-red-300">
                    ⚠️ Invalid URL: you need <code>roomId</code> and <code>userId</code>
                </p>
            </div>
        );
    }

    // render different phases
    const renderPhase = () => {
        switch (roomPhase) {
            case 'waiting':
                return (
                    <Waiting
                        roomStatus={roomStatus}
                        isHost={isHost}
                        onStart={() => startRound(userId, roomId)}
                    />
                );

            case 'startGame':
                return <StartGame isHost={isHost} meme={currentMeme} />;


            case 'remakeMeme':
                return (
                    <RemakeMeme
                        roomId={roomId}
                        userId={userId}
                        players={players}
                        isHost={isHost}
                    />
                );

            case 'ended':
                return <Ended players={players} />;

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
