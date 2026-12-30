import React, { useEffect, useState } from 'react';

// The address bar already holds the spot, so sharing is just copying it.
const ShareButton = ({ sheet }) => {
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
      {sheet && typeof navigator.share === 'function' && (
        // closing the share sheet without sharing is not an error worth saying
        <button type="button" onClick={() => navigator.share({ title: document.title, url: window.location.href }).catch(() => {})}>Share</button>
      )}
      <button type="button" onClick={copy}>Copy link</button>
    </>
  );
};

export default ShareButton;
