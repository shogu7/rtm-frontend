import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket';
import { BackButton } from '../components/shared/BackButton';

export const Room = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const roomId = searchParams.get('roomId');
    const userId = searchParams.get('userId');

    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

    // socket hook
    const { players, joinRoom, startRound, endRound, roomStatus } = useSocket(API_BASE);
    const hasJoinedRef = useRef(false);

    // room details state
    const [roomCode, setRoomCode] = useState<string | null>(null);
    const [hostUserId, setHostUserId] = useState<string | null>(null);

    // check for invalid URL params
    const isInvalid = !roomId || !userId;
    const isHost = userId === hostUserId;

    //#region: UseEffects
    useEffect(() => {
        // join the room only once
        if (roomId && userId && !hasJoinedRef.current) {
            joinRoom(userId, roomId);
            hasJoinedRef.current = true;
        }
    }, [roomId, userId, joinRoom]); // joinRoom is stable (useCallback)

    useEffect(() => {
        // fetch room details (code, host) for display
        if (!roomId) return;

        fetch(`${API_BASE}/api/rooms/id/${roomId}`)
            .then(res => res.json())
            .then(room => {
                setRoomCode(room.roomCode);
                setHostUserId(room.hostUserId);
            })
            .catch(() => {
                console.error('Impossible de récupérer la room');
            });
    }, [API_BASE, roomId]);


    useEffect(() => {
        // redirect to game page when the host starts the game
        if (roomStatus === 'playing') {
            navigate(`/game?roomId=${roomId}&userId=${userId}`);
        }
    }, [roomStatus, navigate, roomId, userId]);
    //#endregion

    // if missing params (roomId or userId), then show error
    if (isInvalid) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
                <div className="bg-red-900/30 border border-red-500/50 p-6 rounded-xl">
                    <p className="text-red-300 font-medium">
                        ⚠️ Invalid URL: you need <code className="bg-slate-900 px-2 py-1 rounded">roomId</code> and <code className="bg-slate-900 px-2 py-1 rounded">userId</code> in the URL
                    </p>
                </div>
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
            <div className="max-w-4xl mx-auto">
                {/* Back Button */}
                <div className="mb-8">
                    <BackButton label="Retour" className="text-slate-400 hover:text-white transition-colors" />
                </div>

                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
                        Waiting Room
                    </h1>
                    {roomCode && (
                        <div className="inline-block bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl px-8 py-4">
                            <p className="text-slate-400 text-sm mb-1">Room ID</p>
                            <p className="text-4xl font-bold text-white tracking-widest">{roomCode}</p>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Players List */}
                    <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-8">
                        <h2 className="text-2xl font-semibold text-white mb-6">
                            Joueurs ({players.length}/6)
                        </h2>
                        <div className="space-y-3">
                            {players.map((p) => {
                                const id = typeof p === 'string' ? p : p.userId;
                                const isCurrentUser = id === userId;
                                const isRoomHost = id === hostUserId;

                                return (
                                    <div
                                        key={id}
                                        className={`flex items-center justify-between p-4 rounded-xl transition-all ${isCurrentUser
                                            ? 'bg-indigo-900/30 border border-indigo-500/50'
                                            : 'bg-slate-900/50 border border-slate-700/30'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${isCurrentUser
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-slate-700 text-slate-300'
                                                }`}>
                                                {id.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-white font-medium">{id}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {isCurrentUser && (
                                                <span className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-full font-medium">
                                                    You
                                                </span>
                                            )}
                                            {isRoomHost && (
                                                <span className="text-xs bg-purple-600 text-white px-3 py-1 rounded-full font-medium">
                                                    Host
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            {players.length === 0 && (
                                <div className="text-center py-12">
                                    <p className="text-slate-500">Aucun joueur pour le moment...</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Info & Controls Sidebar */}
                    <div className="space-y-6">
                        {/* Room Info */}
                        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-6">
                            <h3 className="text-lg font-semibold text-white mb-4">Informations</h3>
                            <div className="space-y-3">
                                {hostUserId && (
                                    <div>
                                        <p className="text-slate-400 text-sm">Host of the room</p>
                                        <p className="text-white font-medium">{hostUserId}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-slate-400 text-sm">ID of the room</p>
                                    <p className="text-white font-mono text-xs break-all">{roomId}</p>
                                </div>
                            </div>
                        </div>

                        {/* Controls (only for host) */}
                        {isHost && (
                            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-6">
                                <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>
                                <div className="space-y-3">
                                    <button
                                        onClick={() => startRound(userId, roomId)}
                                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-indigo-500/50 hover:scale-[1.02] transition-all"
                                    >
                                        Start Game
                                    </button>
                                    <button
                                        onClick={() => endRound(roomId)}
                                        className="w-full bg-slate-700 text-white font-semibold py-3 px-6 rounded-xl hover:bg-slate-600 transition-all"
                                    >
                                        End the Round
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Waiting message for non-hosts */}
                        {!isHost && (
                            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-6">
                                <div className="text-center">
                                    <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="text-slate-400 text-sm">
                                        Waiting for the host to start the game...
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
