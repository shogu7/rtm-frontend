import { useEffect } from 'react';
import { useSocket } from '../hooks/useSocket';

const serverUrl = 'http://localhost:3000';

export const Room = () => {
  const { players, joinRoom, startRound } = useSocket(serverUrl);

  useEffect(() => {
  // join a test room
  //  joinRoom('user2', 'af94a718-e847-4385-9601-6715e8ce2611');
  }, [joinRoom]);

  return (
    <div>
      <h1>Room</h1>
      <h2>Joueurs :</h2>
      <ul>
        {players.map((p) => (
          <li key={p.userId}>{p.userId}</li>
        ))}
      </ul>
      <button onClick={() => startRound('af94a718-e847-4385-9601-6715e8ce2611')}>
        Start Round
      </button>
    </div>
  );
};
