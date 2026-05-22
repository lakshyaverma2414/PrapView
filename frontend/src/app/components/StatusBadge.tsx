import { motion } from "motion/react";

interface StatusBadgeProps {
  status: "online" | "offline" | "processing" | "success" | "error";
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const statusConfig = {
    online: {
      color: "bg-green-400",
      text: "Online",
      pulse: true,
    },
    offline: {
      color: "bg-gray-400",
      text: "Offline",
      pulse: false,
    },
    processing: {
      color: "bg-cyan-400",
      text: "Processing",
      pulse: true,
    },
    success: {
      color: "bg-green-400",
      text: "Success",
      pulse: false,
    },
    error: {
      color: "bg-red-400",
      text: "Error",
      pulse: true,
    },
  };

  const config = statusConfig[status];

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-xl border border-white/10">
      <div className="relative">
        <div className={`w-2 h-2 rounded-full ${config.color}`} />
        {config.pulse && (
          <motion.div
            className={`absolute inset-0 w-2 h-2 rounded-full ${config.color}`}
            animate={{
              scale: [1, 2, 1],
              opacity: [0.8, 0, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        )}
      </div>
      <span className="text-white text-sm font-medium">{label || config.text}</span>
    </div>
  );
}
