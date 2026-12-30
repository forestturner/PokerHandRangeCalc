import React, { useState } from 'react';
import { findTerms } from '../../util/glossary.js';

const Glossary = () => {
  const [search, setSearch] = useState('');
  const found = findTerms(search);
  return (
    <section className="panel glossary">
      <div className="panel-head"><h2>Words used here</h2></div>
      <input type="search" aria-label="Find a word" placeholder="Find a word" value={search} onChange={(e) => setSearch(e.target.value)} />
      {!found.length && <p className="results-hint">No word matches that.</p>}
      <dl>
        {found.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}
      </dl>
    </section>
  );
};

export default Glossary;
