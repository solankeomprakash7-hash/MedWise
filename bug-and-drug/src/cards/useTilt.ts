import { useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../systems/motionPrefs';

const MAX = 12; // degrees

/**
 * 3D tilt that follows the finger, or the gyroscope when the phone allows it (max 12°).
 * Returns spring-smoothed rotate values plus a sheen offset for the holographic layer.
 */
export function useTilt() {
  const reduced = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(ry, { stiffness: 260, damping: 22 });
  const sheenX = useTransform(rotateY, [-MAX, MAX], ['-35%', '35%']);
  const sheenOpacity = useTransform(rotateY, (v) => 0.35 + Math.min(0.45, Math.abs(v) / 25));
  const touching = useRef(false);

  useEffect(() => {
    if (reduced) return;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (touching.current || e.beta == null || e.gamma == null) return;
      rx.set(Math.max(-MAX, Math.min(MAX, (e.beta - 45) / 3)));
      ry.set(Math.max(-MAX, Math.min(MAX, e.gamma / 3)));
    };
    window.addEventListener('deviceorientation', onTilt);
    return () => window.removeEventListener('deviceorientation', onTilt);
  }, [reduced, rx, ry]);

  const handlers = reduced
    ? {}
    : {
        onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
          touching.current = true;
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry.set(px * MAX * 2);
          rx.set(-py * MAX * 2);
        },
        onPointerLeave: () => { touching.current = false; rx.set(0); ry.set(0); },
        onPointerUp: () => { touching.current = false; },
      };

  /** iOS asks permission for motion sensors; call from a tap. */
  const askGyro = () => {
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE.requestPermission === 'function') DOE.requestPermission().catch(() => {});
  };
  return { rotateX, rotateY, sheenX, sheenOpacity, handlers, askGyro };
}
