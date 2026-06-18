import { useEffect, useState, useRef } from 'react';

export function useBrowserSensor(onIntentDetected: (intent: string) => void) {
  const [metrics, setMetrics] = useState({ velocity: 0, scrollSpeed: 0, clickCount: 0 });
  
  const callbackRef = useRef(onIntentDetected);
  useEffect(() => {
    callbackRef.current = onIntentDetected;
  }, [onIntentDetected]);

  const dataRef = useRef({
    lastX: 0,
    lastY: 0,
    startY: -1,
    lastScrollDir: 0, // 1 for down, -1 for up
    velocity: 0,
    scrollSpeed: 0,
    clickTimestamps: [] as number[],
    scrollDirectionChanges: 0,
    microMovements: 0,
    lastInteractionTime: Date.now()
  });

  const lastScrollMapRef = useRef(new Map<EventTarget, number>());

  useEffect(() => {
    const EVALUATION_INTERVAL = 3000;

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      if (dataRef.current.lastX === 0 && dataRef.current.lastY === 0) {
        dataRef.current.lastX = clientX;
        dataRef.current.lastY = clientY;
      }
      
      if (dataRef.current.startY === -1) {
        dataRef.current.startY = clientY;
      }

      const dx = clientX - dataRef.current.lastX;
      const dy = clientY - dataRef.current.lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      dataRef.current.velocity += dist;
      
      if (dist > 0 && dist < 10) {
        dataRef.current.microMovements += 1;
      }

      dataRef.current.lastX = clientX;
      dataRef.current.lastY = clientY;
      dataRef.current.lastInteractionTime = Date.now();
    };

    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      let currentScrollY = target.scrollTop;
      
      if (currentScrollY === undefined) {
        if (target === (document as unknown as HTMLElement) || target === document.documentElement) {
          currentScrollY = window.scrollY;
        } else {
          return;
        }
      }

      const map = lastScrollMapRef.current;
      const lastScrollY = map.get(target) || currentScrollY;
      const dy = currentScrollY - lastScrollY;
      
      const currentDir = dy > 0 ? 1 : (dy < 0 ? -1 : 0);
      if (currentDir !== 0 && dataRef.current.lastScrollDir !== 0 && currentDir !== dataRef.current.lastScrollDir) {
        dataRef.current.scrollDirectionChanges += 1;
      }
      if (currentDir !== 0) {
        dataRef.current.lastScrollDir = currentDir;
      }

      dataRef.current.scrollSpeed += Math.abs(dy);
      map.set(target, currentScrollY);
      dataRef.current.lastInteractionTime = Date.now();
    };

    const handleClick = () => {
      dataRef.current.clickTimestamps.push(Date.now());
      dataRef.current.lastInteractionTime = Date.now();
    };

    let tickingMouse = false;
    const throttledMouseMove = (e: MouseEvent) => {
      if (!tickingMouse) {
        window.requestAnimationFrame(() => {
          handleMouseMove(e);
          tickingMouse = false;
        });
        tickingMouse = true;
      }
    };

    let tickingScroll = false;
    const throttledScroll = (e: Event) => {
      if (!tickingScroll) {
        window.requestAnimationFrame(() => {
          handleScroll(e);
          tickingScroll = false;
        });
        tickingScroll = true;
      }
    };

    window.addEventListener('mousemove', throttledMouseMove);
    // CRITICAL FIX: Use event capturing (true) to catch scroll events on hidden overflow divs!
    window.addEventListener('scroll', throttledScroll, true);
    window.addEventListener('click', handleClick);

    const evaluationTimer = setInterval(() => {
      const { 
        velocity, scrollSpeed, clickTimestamps, scrollDirectionChanges, 
        lastY, startY, microMovements, lastInteractionTime 
      } = dataRef.current;
      
      const clickCount = clickTimestamps.length;
      
      setMetrics({
        velocity: Math.round(velocity / 3),
        scrollSpeed: Math.round(scrollSpeed / 3),
        clickCount
      });

      const HIGH_VELOCITY = 1000; 
      const LOW_VELOCITY = 200;
      const HIGH_SCROLL = 800;
      const MEDIUM_SCROLL = 250;
      const LOW_SCROLL = 50;
      
      const timeSinceInteraction = (Date.now() - lastInteractionTime) / 1000;
      const distanceMovedUp = startY !== -1 ? (startY - lastY) : 0;

      let detectedIntent = "DEFAULT";

      // 1. EXIT_INTENT: Mouse very high up AND moved up significantly
      if (lastY < 50 && distanceMovedUp > 100) { 
        detectedIntent = "EXIT_INTENT";
      }
      // 2. FRUSTRATED: 4+ clicks OR 3+ scroll direction changes
      else if (clickCount >= 4 || scrollDirectionChanges >= 3) {
        detectedIntent = "FRUSTRATED";
      }
      // 3. STRESSED: erratic global movement (fast mouse AND fast scrolling)
      else if (velocity > HIGH_VELOCITY && scrollSpeed > HIGH_SCROLL) {
        detectedIntent = "STRESSED";
      }
      // 4. EXCITED: active, engaged browsing
      else if (clickCount >= 2 && scrollSpeed > MEDIUM_SCROLL) {
        detectedIntent = "EXCITED";
      }
      // 5. HESITANT: hovering, paralyzed decision making
      else if (velocity < LOW_VELOCITY && microMovements > 5 && scrollSpeed === 0) {
        detectedIntent = "HESITANT";
      }
      // 6. FATIGUED: slow, lingering
      else if (velocity < LOW_VELOCITY && scrollSpeed < LOW_SCROLL && timeSinceInteraction > 3) {
        detectedIntent = "FATIGUED";
      }

      callbackRef.current(detectedIntent);

      // Reset accumulators
      dataRef.current.velocity = 0;
      dataRef.current.scrollSpeed = 0;
      dataRef.current.clickTimestamps = [];
      dataRef.current.scrollDirectionChanges = 0;
      dataRef.current.microMovements = 0;
      dataRef.current.startY = -1; // Reset start Y for trajectory
      
    }, EVALUATION_INTERVAL);

    return () => {
      window.removeEventListener('mousemove', throttledMouseMove);
      window.removeEventListener('scroll', throttledScroll, true);
      window.removeEventListener('click', handleClick);
      clearInterval(evaluationTimer);
    };
  }, []);

  return metrics;
}
