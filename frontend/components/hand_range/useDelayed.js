import { useEffect, useState } from 'react';

// Works a slow number out after a pause, so dragging and typing stay smooth. Pass it a function
// that only changes when its inputs do. "undefined" means still working.
const useDelayed = (work) => {
  const [done, setDone] = useState({});

  useEffect(() => {
    const timer = setTimeout(() => setDone({ work, value: work() }), 200);
    return () => clearTimeout(timer);
  }, [work]);

  return done.work === work ? done.value : undefined;
};

export default useDelayed;
