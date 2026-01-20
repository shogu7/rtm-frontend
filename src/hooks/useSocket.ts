import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

// player interface
interface Player { userId: string; }

// return type of useSocket
interface UseSocketReturn {
    getSocket: () => Socket | null;
    players: Player[];
    joinRoom: (userId: string, roomId: string) => void;
    startRound: (roomId: string) => void;
    endRound: (roomId: string) => void;
    vote: (roomId: string, userId: string, score: number) => void;
}


// hook to manage socket connection and events
export function useSocket(serverUrl: string): UseSocketReturn {
    // socket reference
    const socketRef = useRef<Socket | null>(null);
    const [players, setPlayers] = useState<Player[]>([]);

    useEffect(() => {
        // deploy socket if not already done
        if (!socketRef.current) {
            const socket = io(serverUrl, {
                transports: ['polling'],
                upgrade: true,
                reconnectionAttempts: 5,
                timeout: 20000,
            });
            socketRef.current = socket;

            //#region: socket event handlers
            const onConnect = () => {
                console.log('[socket] connected', socket.id);
            };

            const onDisconnect = (reason: string) => {
                console.log('[socket] disconnected', reason);
                setPlayers([]); // clear UI on disconnect
            };

            const onPlayerJoined = (data: { userId: string }) => {
                console.log('[socket] playerJoined', data.userId);
                setPlayers(prev => {
                    if (prev.some(p => p.userId === data.userId)) return prev;
                    return [...prev, { userId: data.userId }];
                });
            };

            const onRoomData = (data: { players: Player[] }) => {
                console.log('[socket] roomData', data.players);
                setPlayers(data.players || []);
            };

            socket.on('connect', onConnect);
            socket.on('disconnect', onDisconnect);
            socket.on('playerJoined', onPlayerJoined);
            socket.on('roomData', onRoomData);

            // debug
            socket.on('errorMessage', (d) => console.warn('[socket] errorMessage', d));
            socket.on('roundStarted', (d) => console.log('[socket] roundStarted', d));
            socket.on('roundEnded', (d) => console.log('[socket] roundEnded', d));
            socket.on('voteReceived', (d) => console.log('[socket] voteReceived', d));
            //#endregion
        }

        return () => {
            // no-op cleanup: keep socket alive to avoid premature disconnects during StrictMode
        };
    }, [serverUrl]);

    // helper to emit events when socket is connected
    const emitWhenConnected = useCallback(
        <T extends Record<string, unknown> | string | number | null>(event: string, payload: T) => {
            const s = socketRef.current;
            if (!s) {
                console.warn('[socket] emit dropped, no socket instance', event, payload);
                return;
            }
            if (s.connected) {
                console.log('[socket] emit now', event, payload);
                s.emit(event, payload);
                return;
            }
            console.log('[socket] not connected yet, will emit on connect:', event, payload);
            const once = () => {
                s.emit(event, payload);
                s.off('connect', once);
            };
            s.on('connect', once);
        },
        []
    );

    // action: join a room
    const joinRoom = useCallback((userId: string, roomId: string) => {
        emitWhenConnected('joinRoom', { userId, roomId });
    }, [emitWhenConnected]);

    // action: start a round
    const startRound = useCallback((roomId: string) => {
        emitWhenConnected('startRound', roomId);
    }, [emitWhenConnected]);

    // action: end a round
    const endRound = useCallback((roomId: string) => {
        emitWhenConnected('endRound', roomId);
    }, [emitWhenConnected]);

    // action: vote
    const vote = useCallback((roomId: string, userId: string, score: number) => {
        emitWhenConnected('vote', { roomId, userId, score });
    }, [emitWhenConnected]);

    // return the hook API
    return {
        getSocket: () => socketRef.current,
        players,
        joinRoom,
        startRound,
        endRound,
        vote,
    };
}
