import { motion } from "motion/react";

interface AIAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  isActive?: boolean;
}

export function AIAvatar({ size = "md", isActive = false }: AIAvatarProps) {
  const sizes = {
    sm: "w-16 h-16",
    md: "w-32 h-32",
    lg: "w-48 h-48",
    xl: "w-64 h-64",
  };

  const iconSizes = {
    sm: "text-4xl",
    md: "text-6xl",
    lg: "text-8xl",
    xl: "text-9xl",
  };

  return (
    <div className="relative">
      {/* Outer glow ring */}
      <motion.div
        className={`${sizes[size]} rounded-full absolute inset-0 bg-gradient-to-br from-cyan-500/30 to-purple-500/30 blur-2xl`}
        animate={
          isActive
            ? {
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5],
              }
            : {}
        }
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Main avatar */}
      <motion.div
        className={`${sizes[size]} rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 backdrop-blur-xl border border-white/10 flex items-center justify-center relative overflow-hidden`}
        animate={
          isActive
            ? {
                scale: [1, 1.05, 1],
              }
            : {}
        }
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Inner glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/10 to-purple-600/10" />

        {/* AI Icon/Emoji */}
        <div className={`relative z-10 ${iconSizes[size]}`}>🤖</div>

        {/* Scan line effect */}
        {isActive && (
          <motion.div
            className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            animate={{
              y: ["-100%", "200%"],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        )}
      </motion.div>

      {/* Orbital rings */}
      {size === "lg" || size === "xl" ? (
        <>
          {[0, 120, 240].map((angle, i) => (
            <motion.div
              key={i}
              className="absolute top-1/2 left-1/2 w-3 h-3 bg-cyan-400 rounded-full"
              style={{
                transformOrigin: "0 0",
              }}
              animate={{
                rotate: [angle, angle + 360],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear",
                delay: i * 0.1,
              }}
            />
          ))}
        </>
      ) : null}
    </div>
  );
}
