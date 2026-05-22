import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NeuralBackground } from "./NeuralBackground";

export function AILoadingScreen() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    "Parsing Resume...",
    "Identifying Skills...",
    "Generating Interview Questions...",
    "Calibrating AI Interviewer...",
    "Preparing Interview Room...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => navigate("/interview-lobby"), 1000);
          return prev;
        }
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <NeuralBackground />

      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Neural Network Visualization */}
        <div className="relative w-80 h-80 mx-auto mb-12">
          {/* Center orb */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              className="w-32 h-32 rounded-full bg-gradient-to-br from-cyan-500/50 to-purple-500/50 blur-xl"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.div
              className="absolute w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center"
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <div className="text-4xl">🤖</div>
            </motion.div>
          </motion.div>

          {/* Orbiting nodes */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 360) / 8;
            return (
              <motion.div
                key={i}
                className="absolute top-1/2 left-1/2 w-4 h-4 bg-cyan-400 rounded-full"
                style={{
                  transformOrigin: "0 0",
                }}
                animate={{
                  rotate: [angle, angle + 360],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "linear",
                  delay: i * 0.1,
                }}
              >
                <motion.div
                  className="w-full h-full bg-cyan-400 rounded-full"
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [1, 0.5, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              </motion.div>
            );
          })}

          {/* Connection lines */}
          <svg className="absolute inset-0 w-full h-full" style={{ overflow: "visible" }}>
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i * 360) / 8;
              const x = 160 + Math.cos((angle * Math.PI) / 180) * 140;
              const y = 160 + Math.sin((angle * Math.PI) / 180) * 140;
              return (
                <motion.line
                  key={i}
                  x1="160"
                  y1="160"
                  x2={x}
                  y2={y}
                  stroke="rgba(0, 255, 255, 0.2)"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                    delay: i * 0.1,
                  }}
                />
              );
            })}
          </svg>
        </div>

        {/* Loading Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              className="flex items-center justify-center gap-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{
                opacity: index <= currentStep ? 1 : 0.3,
                x: 0,
              }}
              transition={{ delay: index * 0.1 }}
            >
              {index < currentStep && (
                <motion.div
                  className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>
              )}
              {index === currentStep && (
                <motion.div
                  className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              )}
              {index > currentStep && (
                <div className="w-6 h-6 rounded-full border-2 border-gray-600" />
              )}
              <span
                className={`text-lg font-medium ${
                  index <= currentStep ? "text-cyan-400" : "text-gray-600"
                }`}
              >
                {step}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Holographic effect */}
        <motion.div
          className="mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <p className="text-gray-400 text-sm">Initializing AI Interview System...</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
