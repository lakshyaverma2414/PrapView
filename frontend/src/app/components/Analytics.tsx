import { motion } from "motion/react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Award, BarChart3, Briefcase, Download, Home, MessageSquareText, RefreshCcw, Target, TrendingUp, UserRound } from "lucide-react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { GlassCard } from "./GlassCard";
import { NeuralBackground } from "./NeuralBackground";
import { clearActiveInterviewSession, getInterviewResult } from "../lib/interview";
import { downloadInterviewReport } from "../lib/api";
import { toast } from "sonner";

export function Analytics() {
  const navigate = useNavigate();
  const result = getInterviewResult();

  useEffect(() => {
    if (!result) {
      navigate("/resume-upload");
    }
  }, [navigate, result]);

  if (!result) {
    return null;
  }

  const { scorecard } = result;
  const overallScore = Math.round(
    (scorecard.communication + scorecard.technical_depth + scorecard.relevance + scorecard.confidence) / 4,
  );
  const answerCount = scorecard.transcript.filter((entry) => entry.role === "user").length;
  const averageAnswerLength = Math.round(
    scorecard.transcript
      .filter((entry) => entry.role === "user")
      .reduce((total, entry) => total + entry.content.split(/\s+/).filter(Boolean).length, 0) /
      Math.max(answerCount, 1),
  );

  const radarData = [
    { skill: "Communication", score: scorecard.communication },
    { skill: "Technical", score: scorecard.technical_depth },
    { skill: "Relevance", score: scorecard.relevance },
    { skill: "Confidence", score: scorecard.confidence },
  ];

  const suggestions = [
    scorecard.communication < 75
      ? "Use a tighter structure such as Situation, Action, and Result so your answers land faster."
      : "Your structure is working well. Keep leading with the direct answer before details.",
    scorecard.technical_depth < 75
      ? "Go deeper on tradeoffs, architectural choices, and why you picked a specific approach."
      : "Your technical depth is solid. Push even further on constraints and engineering tradeoffs.",
    scorecard.relevance < 75
      ? "Connect each story back to the target role so the interviewer hears why it matters."
      : "You stayed relevant well. Keep tying each example directly to the role you want.",
    scorecard.confidence < 75
      ? "Slow down slightly, avoid apologetic phrasing, and end answers with a crisp takeaway."
      : "Your confidence came through well. Maintain that tone while adding more measurable outcomes.",
  ];

  const handleDownloadReport = async () => {
    if (!scorecard.report_url) {
      toast.error("Report is not available for this interview yet.");
      return;
    }

    try {
      await downloadInterviewReport(scorecard.report_url);
      toast.success("Report downloaded.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Report download failed.";
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <NeuralBackground />

      <div className="relative z-10 p-8">
        <motion.div
          className="max-w-7xl mx-auto mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Interview Complete</h1>
              <p className="text-gray-400">Your chat interview scorecard and coaching summary are ready.</p>
            </div>
            <motion.button
              onClick={() => navigate("/")}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Home className="w-5 h-5" />
              Home
            </motion.button>
          </div>
        </motion.div>

        <div className="max-w-7xl mx-auto">
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard className="p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-3xl" />
              <div className="relative z-10 flex items-center justify-between gap-8">
                <div>
                  <p className="text-gray-400 mb-2">Overall Interview Score for {result.role}</p>
                  <div className="flex items-baseline gap-4 mb-4">
                    <span className="text-7xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                      {overallScore}
                    </span>
                    <span className="text-3xl text-gray-400">/100</span>
                  </div>
                  <div className="inline-block px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30">
                    <span className="text-green-400 font-semibold">
                      {overallScore >= 85
                        ? "Strong Interview Performance"
                        : overallScore >= 70
                          ? "Promising with Room to Sharpen"
                          : "Good Foundation to Build On"}
                    </span>
                  </div>
                </div>

                <div className="relative w-64 h-64 hidden lg:block">
                  <svg className="transform -rotate-90" width="256" height="256">
                    <circle
                      cx="128"
                      cy="128"
                      r="110"
                      stroke="rgba(255, 255, 255, 0.05)"
                      strokeWidth="20"
                      fill="none"
                    />
                    <motion.circle
                      cx="128"
                      cy="128"
                      r="110"
                      stroke="url(#scoreGradient)"
                      strokeWidth="20"
                      fill="none"
                      strokeLinecap="round"
                      initial={{ strokeDasharray: "691", strokeDashoffset: "691" }}
                      animate={{ strokeDashoffset: 691 - (691 * overallScore) / 100 }}
                      transition={{ duration: 2, ease: "easeOut" }}
                    />
                    <defs>
                      <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#00ffff" />
                        <stop offset="50%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#3b82f6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Award className="w-24 h-24 text-cyan-400" />
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
            {[
              {
                label: "Technical Depth",
                value: scorecard.technical_depth,
                icon: Target,
                gradient: "from-cyan-500/20 to-blue-500/20",
                bar: "from-cyan-500 to-blue-500",
              },
              {
                label: "Communication",
                value: scorecard.communication,
                icon: TrendingUp,
                gradient: "from-purple-500/20 to-pink-500/20",
                bar: "from-purple-500 to-pink-500",
              },
              {
                label: "Relevance",
                value: scorecard.relevance,
                icon: BarChart3,
                gradient: "from-emerald-500/20 to-teal-500/20",
                bar: "from-emerald-500 to-teal-500",
              },
              {
                label: "Confidence",
                value: scorecard.confidence,
                icon: Award,
                gradient: "from-blue-500/20 to-cyan-500/20",
                bar: "from-blue-500 to-cyan-500",
              },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <GlassCard className="p-6" hover>
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center`}>
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">{item.label}</p>
                      <p className="text-2xl font-bold text-white">{item.value}%</p>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${item.bar}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                    />
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <GlassCard className="p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Score Breakdown</h3>
                <ResponsiveContainer width="100%" height={320}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255, 255, 255, 0.1)" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: "#a0a0c0", fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#a0a0c0" }} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#00ffff"
                      fill="#00ffff"
                      fillOpacity={0.28}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </GlassCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
            >
              <GlassCard className="p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Interview Summary</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <UserRound className="w-5 h-5 text-cyan-400" />
                      <p className="text-sm text-gray-400">Candidate</p>
                    </div>
                    <p className="text-white font-semibold">{result.candidateName || "Anonymous Candidate"}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <Briefcase className="w-5 h-5 text-purple-400" />
                      <p className="text-sm text-gray-400">Role</p>
                    </div>
                    <p className="text-white font-semibold">{result.role}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <MessageSquareText className="w-5 h-5 text-blue-400" />
                      <p className="text-sm text-gray-400">Answers Submitted</p>
                    </div>
                    <p className="text-white font-semibold">{answerCount}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                      <p className="text-sm text-gray-400">Average Answer Length</p>
                    </div>
                    <p className="text-white font-semibold">{averageAnswerLength} words</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 mt-4">
                  <p className="text-sm text-gray-400 mb-2">Resume Context Used</p>
                  <p className="text-gray-200 leading-6">
                    {result.summary || "No explicit summary was available, so the interview relied on extracted skills and the live transcript."}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <GlassCard className="p-8">
              <h3 className="text-2xl font-semibold text-white mb-6">AI Coaching Priorities</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {suggestions.map((suggestion, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 + index * 0.08 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-cyan-400 text-sm">{index + 1}</span>
                    </div>
                    <p className="text-gray-300">{suggestion}</p>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                <motion.button
                  onClick={() => void handleDownloadReport()}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Download className="w-5 h-5" />
                  Download PDF Report
                </motion.button>
                <motion.button
                  onClick={() => navigate("/")}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Home className="w-5 h-5" />
                  Back Home
                </motion.button>
                <motion.button
                  onClick={() => {
                    clearActiveInterviewSession();
                    navigate("/resume-upload");
                  }}
                  className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-all flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RefreshCcw className="w-5 h-5" />
                  Try Another Interview
                </motion.button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
