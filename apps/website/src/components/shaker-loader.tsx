import { motion, useReducedMotion } from "motion/react";

export function ShakerLoader({ label = "Shaking…" }: { label?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="text-muted-foreground flex flex-col items-center gap-3 py-10 text-base"
      role="status"
      aria-live="polite"
    >
      <motion.span
        className="bg-primary inline-block size-10 rounded-full"
        animate={
          reduceMotion ? undefined : { rotate: [0, -14, 14, -10, 10, 0], x: [0, -2, 2, -1, 1, 0] }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 0.9, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }
        }
        aria-hidden
      />
      <span>{label}</span>
    </div>
  );
}
