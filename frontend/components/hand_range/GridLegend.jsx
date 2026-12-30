import React from 'react';

const GridLegend = () => (
  <p className="grid-legend">
    <span><i className="key-pair" /> Pairs, down the diagonal</span>
    <span><i className="key-suited" /> Suited, above it</span>
    <span><i className="key-offsuit" /> Offsuit, below it</span>
    <span><i className="key-in" /> In the range</span>
  </p>
);

export default GridLegend;
