import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';
import { press, spring } from '../design/motion';
import { tapFeedback } from '../systems/feedback';

type Props = HTMLMotionProps<'button'> & { feedback?: boolean };

/**
 * Every tappable thing. Scales to 0.96 on press (starts in under 100 ms), springs back,
 * and fires a 10 ms haptic plus an optional sound tick.
 */
export const Pressable = forwardRef<HTMLButtonElement, Props>(function Pressable(
  { feedback = true, onPointerDown, type = 'button', ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: press.scale }}
      transition={spring.default}
      onPointerDown={(e) => {
        if (feedback) tapFeedback();
        onPointerDown?.(e);
      }}
      {...rest}
    />
  );
});
