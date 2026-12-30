// Animation is on only when chosen in Options and the device has not asked for less of it.
export const lessMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export const motionOn = () => document.documentElement.dataset.motion === 'on' && !lessMotion();
