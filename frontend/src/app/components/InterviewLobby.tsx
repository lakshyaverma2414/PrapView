import { motion } from "motion/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "./GlassCard";
import { NeuralBackground } from "./NeuralBackground";
import { AIAvatar } from "./AIAvatar";
import { Mic, Video, Settings, PlayCircle, FileText, Clock, Target } from "lucide-react";

export function InterviewLobby() {
  const navigate = useNavigate();
  const [micEnabled, setMicEnabled] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <NeuralBackground />

      <motion.div
        className="relative z-10 w-full max-w-5xl px-6"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - AI Interviewer Preview */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard className="p-8 h-full">
              <h3 className="text-xl font-semibold text-white mb-6">AI Interviewer</h3>

              {/* AI Avatar */}
              <div className="relative mb-6">
                <div className="aspect-video rounded-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-white/10 overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <AIAvatar size="md" isActive={true} />
                  </div>

                  {/* Ambient effects */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent"
                    animate={{
                      opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-400">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <span>Role: Senior Frontend Developer</span>
                </div>
                <div className="flex items-center gap-3 text-gray-400">
                  <Target className="w-5 h-5 text-purple-400" />
                  <span>Difficulty: Intermediate</span>
                </div>
                <div className="flex items-center gap-3 text-gray-400">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <span>Duration: ~30 minutes</span>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Right - Interview Setup */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlassCard className="p-8 h-full flex flex-col">
              <h3 className="text-xl font-semibold text-white mb-6">Interview Setup</h3>

              {/* Resume Summary */}
              <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/5">
                <h4 className="text-sm font-medium text-gray-400 mb-2">Resume Summary</h4>
                <p className="text-white text-sm mb-3">
                  Based on your resume, we've customized this interview to focus on React, TypeScript, and System Design.
                </p>
                <div className="flex flex-wrap gap-2">
                  {["React", "TypeScript", "Node.js", "AWS"].map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 text-xs rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Device Controls */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${micEnabled ? 'bg-green-500/20' : 'bg-gray-500/20'} flex items-center justify-center`}>
                      <Mic className={`w-5 h-5 ${micEnabled ? 'text-green-400' : 'text-gray-400'}`} />
                    </div>
                    <span className="text-white">Microphone</span>
                  </div>
                  <button
                    onClick={() => setMicEnabled(!micEnabled)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      micEnabled
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                    }`}
                  >
                    {micEnabled ? 'Enabled' : 'Enable'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${videoEnabled ? 'bg-green-500/20' : 'bg-gray-500/20'} flex items-center justify-center`}>
                      <Video className={`w-5 h-5 ${videoEnabled ? 'text-green-400' : 'text-gray-400'}`} />
                    </div>
                    <span className="text-white">Camera</span>
                  </div>
                  <button
                    onClick={() => setVideoEnabled(!videoEnabled)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      videoEnabled
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                    }`}
                  >
                    {videoEnabled ? 'Enabled' : 'Enable'}
                  </button>
                </div>
              </div>

              {/* Start Button */}
              <motion.button
                onClick={() => navigate("/interview")}
                className="w-full mt-auto py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 transition-all flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <PlayCircle className="w-5 h-5" />
                Start Interview
              </motion.button>

              <p className="text-center text-gray-500 text-xs mt-4">
                Make sure you're in a quiet environment before starting
              </p>
            </GlassCard>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
