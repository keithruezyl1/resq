export function playRingingTone() {
  return new Promise((resolve) => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      setTimeout(resolve, 1000);
      return;
    }

    try {
      const ctx = new AudioContext();
      const masterGain = ctx.createGain();
      masterGain.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.frequency.value = 440;
      osc2.frequency.value = 480;

      osc1.connect(masterGain);
      osc2.connect(masterGain);

      // volume envelope
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
      masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.05);
      masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 1.0);
      masterGain.gain.setValueAtTime(0, ctx.currentTime + 1.05);

      masterGain.gain.setValueAtTime(0, ctx.currentTime + 1.5);
      masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 1.55);
      masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 2.5);
      masterGain.gain.setValueAtTime(0, ctx.currentTime + 2.55);

      osc1.start(ctx.currentTime);
      osc2.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 2.6);
      osc2.stop(ctx.currentTime + 2.6);

      osc1.onended = () => {
        if (ctx.state !== 'closed') ctx.close();
        resolve();
      };
    } catch(e) {
      console.error("Audio generation failed: ", e);
      resolve();
    }
  });
}

export function playHangupTone() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  try {
    const ctx = new AudioContext();
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.frequency.value = 425; // Busy tone approx
    osc.connect(masterGain);

    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.05);
    masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.2);
    masterGain.gain.setValueAtTime(0, ctx.currentTime + 0.25);

    masterGain.gain.setValueAtTime(0, ctx.currentTime + 0.35);
    masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.4);
    masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.55);
    masterGain.gain.setValueAtTime(0, ctx.currentTime + 0.6);

    masterGain.gain.setValueAtTime(0, ctx.currentTime + 0.7);
    masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.75);
    masterGain.gain.setValueAtTime(0.1, ctx.currentTime + 0.9);
    masterGain.gain.setValueAtTime(0, ctx.currentTime + 0.95);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.0);

    osc.onended = () => {
       if (ctx.state !== 'closed') ctx.close();
    };
  } catch (e) {
     console.error("Audio generation failed: ", e);
  }
}
