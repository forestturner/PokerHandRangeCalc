import React, { useEffect, useState } from 'react';

const CopyRange = ({ text }) => {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied');
    } catch {
      setMessage('Select the text above and copy it');
    }
  };
  return (
    <p className="copy-range">
      <button type="button" className="link-button" disabled={!text} onClick={copy}>Copy range</button> <span role="status">{message}</span>
    </p>
  );
};

export default CopyRange;
