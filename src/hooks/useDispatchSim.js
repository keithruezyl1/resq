import { useState, useEffect } from 'react';

const STAGES = ['Dispatched', 'En Route', 'Arriving', 'Arrived'];

export function useDispatchSim(eta, onComplete) {
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const etaMs = eta * 1000;
    const startTime = Date.now();
    let rAF;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      let p = Math.min(elapsed / etaMs, 1.0);
      setProgress(p);

      if (p < 1.0) {
        rAF = requestAnimationFrame(tick);
      }
    };
    rAF = requestAnimationFrame(tick);
    
    const timers = [];
    
    // Stage 0: Dispatched (immediate)
    setStageIndex(0);
    
    // Stage 1: En Route (Math.min(5000, etaMs * 0.25))
    timers.push(setTimeout(() => setStageIndex(1), Math.min(5000, etaMs * 0.25)));
    
    // Stage 2: Arriving (ETA * 0.85)
    timers.push(setTimeout(() => setStageIndex(2), Math.max(5000, etaMs * 0.85)));
    
    // Stage 3: Arrived (ETA * 1.0)
    timers.push(setTimeout(() => {
      setStageIndex(3);
      if (onComplete) {
        setTimeout(onComplete, 3000); // 3s after Arrived → auto end
      }
    }, etaMs));
    
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(rAF);
    };
  }, [eta, onComplete]);

  return { stage: STAGES[stageIndex], stageIndex, progress };
}
