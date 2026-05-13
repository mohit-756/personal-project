import { cn } from '@/src/lib/utils';
import { motion, HTMLMotionProps } from 'motion/react';

interface GlassPanelProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
}

export function GlassPanel({ children, className, ...props }: GlassPanelProps) {
  return (
    <motion.div
      className={cn("glass-panel rounded-xl p-6 shadow-sm", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
