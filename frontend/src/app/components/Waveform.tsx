import { motion } from "motion/react";

interface WaveformProps {
  isActive?: boolean;
  bars?: number;
}

export function Waveform({ isActive = true, bars = 40 }: WaveformProps) {
  return (
    <div className="flex items-center justify-center gap-1 h-20">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-cyan-400 to-purple-500 rounded-full"
          animate={
            isActive
              ? {
                  height: [20, Math.random() * 60 + 20, 20],
                }
              : { height: 4 }
          }
          transition={{
            duration: 0.5 + Math.random() * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.03,
          }}
        />
      ))}
    </div>
  );
}
