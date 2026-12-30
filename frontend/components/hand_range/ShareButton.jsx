import React, { useEffect, useState } from 'react';

// The address bar already holds the spot, so sharing is just copying it.
const ShareButton = () => {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage('Link copied');
    } catch {
      setMessage('Copy the address bar instead');
    }
  };

  return (
    <>
      <span role="status">{message}</span>
      <button type="button" onClick={copy}>Copy link</button>
    </>
  );
};

export default ShareButton;
