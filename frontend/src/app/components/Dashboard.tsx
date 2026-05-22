import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "./GlassCard";
import { NeuralBackground } from "./NeuralBackground";
import {
  Home,
  FileText,
  BarChart3,
  Settings,
  Upload,
  PlayCircle,
  TrendingUp,
  Award,
  Clock,
  Target,
} from "lucide-react";

export function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    { label: "Interviews Completed", value: "12", icon: Award, color: "from-cyan-500 to-blue-500" },
    { label: "Average Score", value: "87%", icon: Target, color: "from-purple-500 to-pink-500" },
    { label: "Total Time", value: "8.5h", icon: Clock, color: "from-blue-500 to-cyan-500" },
    { label: "Improvement", value: "+15%", icon: TrendingUp, color: "from-green-500 to-emerald-500" },
  ];

  const recentInterviews = [
    { role: "Senior Frontend Developer", score: 92, date: "2 days ago", status: "Excellent" },
    { role: "Full Stack Engineer", score: 85, date: "5 days ago", status: "Good" },
    { role: "React Developer", score: 88, date: "1 week ago", status: "Very Good" },
  ];

  const sidebarItems = [
    { icon: Home, label: "Dashboard", active: true, path: "/dashboard" },
    { icon: FileText, label: "Interviews", active: false, path: "/dashboard" },
    { icon: BarChart3, label: "Analytics", active: false, path: "/dashboard" },
    { icon: Upload, label: "Resume", active: false, path: "/resume-upload" },
    { icon: Settings, label: "Settings", active: false, path: "/dashboard" },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden flex">
      <NeuralBackground />

      {/* Sidebar */}
      <motion.div
        className="relative z-10 w-64 border-r border-white/10 backdrop-blur-xl bg-white/5 p-6"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-10">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            AI Interview
          </h1>
          <p className="text-gray-400 text-sm">Platform</p>
        </div>

        <nav className="space-y-2">
          {sidebarItems.map((item, index) => (
            <motion.button
              key={index}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                item.active
                  ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
              whileHover={{ x: 5 }}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </motion.button>
          ))}
        </nav>
      </motion.div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-3xl font-bold text-white mb-2">Welcome back, Alex!</h2>
            <p className="text-gray-400">Ready to ace your next interview?</p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard className="p-6" hover>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* Start New Interview CTA */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <GlassCard className="p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-3xl" />
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Ready for your next challenge?</h3>
                  <p className="text-gray-400 mb-6">Start a new AI-powered mock interview session</p>
                  <motion.button
                    onClick={() => navigate("/resume-upload")}
                    className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 transition-all flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <PlayCircle className="w-5 h-5" />
                    Start New Interview
                  </motion.button>
                </div>
                <div className="hidden lg:block">
                  <div className="w-48 h-48 rounded-full bg-gradient-to-br from-cyan-500/30 to-purple-500/30 flex items-center justify-center">
                    <PlayCircle className="w-24 h-24 text-cyan-400" />
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Recent Interviews */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h3 className="text-xl font-bold text-white mb-4">Recent Interviews</h3>
            <div className="space-y-4">
              {recentInterviews.map((interview, index) => (
                <GlassCard key={index} className="p-6" hover>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-cyan-400" />
                      </div>
                      <div>
                        <h4 className="text-white font-semibold">{interview.role}</h4>
                        <p className="text-gray-400 text-sm">{interview.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-cyan-400">{interview.score}%</div>
                      <div className="text-sm text-gray-400">{interview.status}</div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
