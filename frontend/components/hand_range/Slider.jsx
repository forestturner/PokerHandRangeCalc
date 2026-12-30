import React from 'react';

const RangeSlider = ({ value, label, onChange }) => (
  <div className="range-slider">
    <input
      type="range"
      className="range-input"
      aria-label="Top percentage of hands"
      aria-valuetext={`${Number(value.toFixed(1))}% of hands`}
      min={0}
      max={100}
      step={.5}
      value={value}
      onChange={(e) => onChange(e.target.valueAsNumber)}
    />
    <div className="value">{label}</div>
  </div>
);

export default RangeSlider;
