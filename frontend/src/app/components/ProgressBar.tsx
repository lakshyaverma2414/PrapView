import { motion } from "motion/react";

interface ProgressBarProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  variant?: "cyan" | "purple" | "gradient";
}

export function ProgressBar({ progress, label, showPercentage = true, variant = "gradient" }: ProgressBarProps) {
  const variants = {
    cyan: "from-cyan-500 to-cyan-400",
    purple: "from-purple-500 to-purple-400",
    gradient: "from-cyan-500 via-purple-500 to-blue-500",
  };

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex items-center justify-between mb-2">
          {label && <span className="text-sm text-gray-400">{label}</span>}
          {showPercentage && <span className="text-sm text-cyan-400 font-medium">{progress}%</span>}
        </div>
      )}
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${variants[variant]} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
