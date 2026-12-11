import React, { useEffect, useState } from 'react';

export default function App() {
  const page = window.location.pathname;
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      if (page === '/home' || page === '/') { return; }

      const url = page === '/locations'
        ? 'https://rickandmortyapi.com/api/location'
        : 'https://rickandmortyapi.com/api/character';

      const response = await fetch(url);
      if (!response.ok) throw new Error(`API error: ${response.status}. Please try again shortly.`);
      const data = await response.json();

      //Parse necessities for batch fetching
      const count = page === '/characters' ? 100 : data.info.count;
      const ids = Array.from({ length: count }, (_, i) => i + 1).join(',');
      const batch = await fetch(`${url}/${ids}`);
      if (!batch.ok) throw new Error(`API error: ${batch.status}. Please try again shortly.`);
      setItems(await batch.json());
    }

    load().catch((err) => setError(err.message));
  }, [page]);

  let content;

  if (page === '/home' || page === '/') {
    content = <p>“I’m a scientist; because I invent, transform, create, and destroy for a living, and when I don’t like something about the world, I change it.” — Pickle Rick</p>;
  } else if (!['/characters', '/species', '/locations'].includes(page)) {
    content = <p>“Excuse me. Coming through. What are you here for? Just kidding, I don’t care.” — Rick(Page Not Found)</p>;
  } else if (error) {
    content = <p>{error}</p>;
  } else if (!items) {
    content = <p>“If I let you make me nervous, then we can’t get schwifty.” — Rick(Page is loading)</p>;
  } else if (page === '/characters') {
    content = items.map((character) => (
      <div key={character.id}>
        <h2>{character.name}</h2>
        <img src={character.image} alt={character.name} width="150" />
        <p>Species: {character.species}</p>
        <p>Status: {character.status}</p>
      </div>
    ));
  } else if (page === '/species') {
    const species = {};
    for (const character of items) {
      if (!species[character.species]) species[character.species] = [];
      species[character.species].push(character.name);
    }
    content = Object.entries(species).map(([name, names]) => (
      <div key={name}>
        <h2>{name}: {names.length}</h2>
        <p>{names.join(', ')}</p>
      </div>
    ));
  } else {
    const types = {};
    for (const location of items) {
      const type = location.type || 'Unspecified';
      types[type] = (types[type] || 0) + 1;
    }
    content = Object.entries(types).map(([type, count]) => (
      <p key={type}>{type}: {count}</p>
    ));
  }

  return (
    <>
      <nav>
        <a href="/home">Home</a> |{' '}
        <a href="/characters">Characters</a> |{' '}
        <a href="/species">Species</a> |{' '}
        <a href="/locations">Locations</a>
      </nav>
      <h1>Rick and Morty</h1>
      {content}
    </>
  );
}
