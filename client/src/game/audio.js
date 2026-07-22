const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
let isMuted = false;

export const setMute = (mute) => {
  isMuted = !!mute;
};

export const getMute = () => {
  return isMuted;
};

export const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
};

export const playShootSound = () => {
  if (isMuted || !audioCtx) return;
  const t = audioCtx.currentTime;
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = 'square';
  // Pitch slide down (pew effect)
  osc.frequency.setValueAtTime(880, t);
  osc.frequency.exponentialRampToValueAtTime(110, t + 0.15);
  
  // Quick fade out
  gain.gain.setValueAtTime(0.2, t);
  gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start(t);
  osc.stop(t + 0.15);
};

export const playPopSound = () => {
  if (isMuted || !audioCtx) return;
  const t = audioCtx.currentTime;
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = 'triangle';
  // Slap bass / pop frequency
  osc.frequency.setValueAtTime(300, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);
  
  // Sharp transient
  gain.gain.setValueAtTime(0.4, t);
  gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start(t);
  osc.stop(t + 0.1);
};
