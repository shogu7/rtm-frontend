import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket';

export const Room = () => {
    const [searchParams] = useSearchParams();
    // get roomId and userId from URL params
    const roomId = searchParams.get('roomId');
    const userId = searchParams.get('userId');

    // avoid different joins on re-renders
    const { players, joinRoom, startRound, endRound } = useSocket('http://localhost:3000');
    const hasJoinedRef = useRef(false);

    const [roomCode, setRoomCode] = useState<string | null>(null);
    const [hostUserId, setHostUserId] = useState<string | null>(null);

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

        fetch(`http://localhost:3000/api/rooms/id/${roomId}`)
            .then(res => res.json())
            .then(room => {
                setRoomCode(room.roomCode);
                setHostUserId(room.hostUserId);
            })
            .catch(() => {
                console.error('Impossible de récupérer la room');
            });
    }, [roomId]);

    // if missing params (romId or userId), then show error
    if (!roomId || !userId) {
        return <div>URL invalide : il faut <code>roomId</code> et <code>userId</code> dans l’URL</div>;
    }

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>Room : {roomId}</h1>

            {/* Display host and room code */}
            {hostUserId && <p>Hôte : <strong>{hostUserId}</strong></p>}
            {roomCode && (
                <p>Code de la room : <strong>{roomCode}</strong></p>
            )}

            {/* Display players */}
            <h2>Joueurs dans la room :</h2>
            <ul>
                {players.map((p) => {
                    const id = typeof p === 'string' ? p : p.userId;
                    // return list of players
                    return (
                        <li key={id} style={{ marginBottom: 6 }}>
                            {id}
                        </li>
                    );
                })}
            </ul>
            <div style={{ marginTop: '1rem' }}>
                <button onClick={() => startRound(roomId)} style={{ marginRight: '1rem' }}>
                    Start Round
                </button>
                <button onClick={() => endRound(roomId)}>End Round</button>
            </div>
        </div>
    );
};
