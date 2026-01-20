import { Link } from 'react-router-dom';

function App() {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Bienvenue sur Remake the Meme !</h1>
      <Link to="/room">
        <button>Entrer dans une Room</button>
      </Link>
    </div>
  );
}

export default App;
