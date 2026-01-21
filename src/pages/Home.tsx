import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3000';

export const Home = () => {
  const navigate = useNavigate();

  const [userId, setUserId] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  // const [createdRoom, setCreatedRoom] = useState<any | null>(null);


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
      setError('Impossible de créer la room');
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
      setError('Code invalide');
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Remake The Meme</h1>

      <input
        placeholder="Ton pseudo"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      />

      <hr />

      <button onClick={createRoom} disabled={!userId}>
        Créer une room
      </button>

      <hr />

      <input
        placeholder="Code de la room"
        value={roomCode}
        onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
      />

      <button onClick={joinWithCode} disabled={!userId || !roomCode}>
        Rejoindre la room
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};
