// src/hooks/useSocket.ts
import { useEffect, useState, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket } from '../socketClient';

// player interface
interface Player { userId: string; }

// return type of useSocket
interface UseSocketReturn {
    getSocket: () => Socket | null;
    players: Player[];
    roomStatus: 'waiting' | 'playing' | 'finished';
    joinRoom: (userId: string, roomId: string) => void;
    startRound: (userId: string, roomId: string) => void;
    endRound: (roomId: string) => void;
    vote: (roomId: string, userId: string, score: number) => void;
    roomPhase: 'waiting' | 'startGame' | 'remakeMeme' | 'ended';
    currentMeme: Meme | null;
}

type Meme = { id: number; videoUrl: string; title?: string | null };

// hook to manage socket connection and events
export function useSocket(serverUrl: string): UseSocketReturn {
    // socket reference
    const socketRef = useRef<Socket | null>(null);
    const [players, setPlayers] = useState<Player[]>([]);
    const [roomStatus, setRoomStatus] = useState<'waiting' | 'playing' | 'finished'>('waiting');
    const [roomPhase, setRoomPhase] = useState<'waiting' | 'startGame' | 'remakeMeme' | 'ended'>('waiting');
    const [currentMeme, setCurrentMeme] = useState<Meme | null>(null);

    useEffect(() => {
        // deploy socket if not already done
        const socket = getSocket(serverUrl);
        socketRef.current = socket;

        //#region: socket event handlers

        // handle connection
        const onConnect = () => {
            console.log('[socket] connected', socket.id);
        };

        // handle disconnection
        const onDisconnect = (reason: string) => {
            console.log('[socket] disconnected', reason);
            setPlayers([]); // clear UI on disconnect
            setRoomStatus('waiting'); // reset status on disconnect
            setRoomPhase('waiting'); // reset phase on disconnect
            setCurrentMeme(null); // reset meme on disconnect
        };

        // handle new player joining
        const onPlayerJoined = (data: { userId: string }) => {
            console.log('[socket] playerJoined', data.userId);
            setPlayers(prev => {
                if (prev.some(p => p.userId === data.userId)) return prev;
                return [...prev, { userId: data.userId }];
            });
        };

        // handle room data updates (players, status, phase)
        const onRoomData = (data: {
            players: Player[];
            status?: 'waiting' | 'playing' | 'finished';
            phase?: 'waiting' | 'startGame' | 'remakeMeme' | 'ended';
            meme?: Meme | null;
        }) => {
            console.log('[socket] roomData', data.players);
            setPlayers(data.players || []);
            if (data.status) setRoomStatus(data.status); // update room status
            if (data.phase) setRoomPhase(data.phase); // update room phase
            if ('meme' in data) setCurrentMeme(data.meme ?? null); // update current meme
        };

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('playerJoined', onPlayerJoined);
        socket.on('roomData', onRoomData);

        // debug events
        socket.on('errorMessage', (d) => console.warn('[socket] errorMessage', d));
        socket.on('roundStarted', (d) => console.log('[socket] roundStarted', d));
        socket.on('roundEnded', (d) => console.log('[socket] roundEnded', d));
        socket.on('voteReceived', (d) => console.log('[socket] voteReceived', d));
        //#endregion

        return () => {
            // cleanup listeners so we don't stack them across mounts/navigations
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('playerJoined', onPlayerJoined);
            socket.off('roomData', onRoomData);

            socket.off('errorMessage');
            socket.off('roundStarted');
            socket.off('roundEnded');
            socket.off('voteReceived');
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
            s.once('connect', () => {
                s.emit(event, payload);
            });
        },
        []
    );

    // action: join a room
    const joinRoom = useCallback((userId: string, roomId: string) => {
        emitWhenConnected('joinRoom', { userId, roomId });
    }, [emitWhenConnected]);

    // action: start a round (host only)
    const startRound = useCallback((userId: string, roomId: string) => {
        const s = socketRef.current;

        if (!s || !s.connected) {
            console.warn('[socket] cannot start game: socket not connected');
            return;
        }

        if (roomStatus !== 'waiting') {
            console.warn('[socket] startGame blocked, roomStatus:', roomStatus);
            return;
        }

        console.log('[socket] emit now startGame', { userId, roomId });
        s.emit('startGame', { userId, roomId });
    }, [roomStatus]);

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
        roomStatus,
        joinRoom,
        startRound,
        endRound,
        vote,
        roomPhase,
        currentMeme
    };
}
