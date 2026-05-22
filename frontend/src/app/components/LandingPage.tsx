import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Brain, Sparkles, Target, BarChart3 } from "lucide-react";
import { NeuralBackground } from "./NeuralBackground";
import { GlassCard } from "./GlassCard";
import { FloatingParticles } from "./FloatingParticles";

export function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: "Resume-Aware Questions",
      description: "Each prompt is generated from your role target and your uploaded resume context.",
    },
    {
      icon: Sparkles,
      title: "Real Coaching",
      description: "Get strengths, weaknesses, and a stronger model answer after every response.",
    },
    {
      icon: Target,
      title: "Chat-First Practice",
      description: "No sign-in and no camera setup. Just upload, answer, and improve.",
    },
    {
      icon: BarChart3,
      title: "Actionable Scorecard",
      description: "Finish with a clean score breakdown across communication, depth, relevance, and confidence.",
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <NeuralBackground />
      <FloatingParticles />

      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 min-h-[80vh]">
          <motion.div
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-block px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-6"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span className="text-cyan-400 text-sm font-medium">Anonymous AI Mock Interview Coach</span>
            </motion.div>

            <h1 className="text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Practice the
              </span>
              <br />
              <span className="text-white">interview before it counts</span>
            </h1>

            <p className="text-xl text-gray-300 mb-10 max-w-2xl">
              Upload your resume, pick the role you want, and step into a guided chat interview that adapts to your background in real time.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <motion.button
                onClick={() => navigate("/resume-upload")}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold text-lg shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start With Resume
              </motion.button>
              <motion.button
                onClick={() => navigate("/resume-upload")}
                className="px-8 py-4 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 text-white font-semibold text-lg hover:bg-white/10 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Try Chat Flow
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            className="flex-1 flex items-center justify-center"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative">
              <motion.div
                className="w-80 h-80 rounded-full bg-gradient-to-br from-cyan-500/20 via-purple-500/20 to-blue-500/20 backdrop-blur-xl border border-white/10 shadow-2xl"
                animate={{
                  scale: [1, 1.05, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/30 to-purple-600/30 blur-xl animate-pulse" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <Brain className="w-32 h-32 text-cyan-400" strokeWidth={1} />
                </div>
              </motion.div>

              {[0, 120, 240].map((angle, index) => (
                <motion.div
                  key={index}
                  className="absolute top-1/2 left-1/2 w-4 h-4 bg-cyan-400 rounded-full"
                  style={{
                    transformOrigin: "0 0",
                  }}
                  animate={{
                    rotate: [angle, angle + 360],
                  }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {features.map((feature, index) => (
            <GlassCard key={index} hover className="p-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </motion.div>
            </GlassCard>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
