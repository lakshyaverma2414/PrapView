import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Briefcase,
  MessageSquareText,
  RefreshCcw,
  Send,
  Sparkles,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { GlassCard } from "./GlassCard";
import { NeuralBackground } from "./NeuralBackground";
import { AIAvatar } from "./AIAvatar";
import { sendInterviewAnswer } from "../lib/api";
import {
  getActiveInterviewSession,
  setActiveInterviewSession,
  setInterviewResult,
  type ActiveInterviewSession,
  type ChatFeedbackResponse,
} from "../lib/interview";

export function LiveInterview() {
  const navigate = useNavigate();
  const chatViewportRef = useRef<HTMLDivElement | null>(null);
  const [session, setSession] = useState<ActiveInterviewSession | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<ChatFeedbackResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const activeSession = getActiveInterviewSession();
    if (!activeSession) {
      navigate("/resume-upload");
      return;
    }
    setSession(activeSession);
    setTimeElapsed(
      Math.max(
        0,
        Math.floor((Date.now() - new Date(activeSession.startedAt).getTime()) / 1000),
      ),
    );
  }, [navigate]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const timer = setInterval(() => {
      setTimeElapsed(Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [session]);

  useEffect(() => {
    chatViewportRef.current?.scrollTo({
      top: chatViewportRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [session?.transcript, feedback]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!session) {
    return null;
  }

  const currentQuestion =
    [...session.transcript].reverse().find((entry) => entry.role === "assistant")?.content || "";
  const progressPercent = Math.min((session.questionCount / 4) * 100, 100);
  const answerCount = session.transcript.filter((entry) => entry.role === "user").length;

  const handleSubmitAnswer = async () => {
    if (!session || !answer.trim() || submitting) {
      return;
    }

    const trimmedAnswer = answer.trim();
    setSubmitting(true);

    try {
      const response = await sendInterviewAnswer(session.sessionId, trimmedAnswer);
      const nextTranscript = [...session.transcript, { role: "user" as const, content: trimmedAnswer }];

      if (response.complete) {
        const completedSession: ActiveInterviewSession = {
          ...session,
          transcript: response.transcript,
          questionCount: response.question_count,
        };
        setActiveInterviewSession(completedSession);
        setInterviewResult({
          sessionId: session.sessionId,
          role: session.role,
          candidateName: session.candidateName,
          summary: session.summary,
          skills: session.skills,
          completedAt: new Date().toISOString(),
          scorecard: response,
        });
        toast.success("Interview complete. Opening analytics...");
        navigate("/analytics");
        return;
      }

      const updatedSession: ActiveInterviewSession = {
        ...session,
        transcript: [...nextTranscript, { role: "assistant", content: response.next_question }],
        questionCount: response.question_count,
      };
      setSession(updatedSession);
      setActiveInterviewSession(updatedSession);
      setFeedback(response);
      setAnswer("");
      toast.success("Answer reviewed. Next question is ready.");
    } catch (chatError) {
      const message = chatError instanceof Error ? chatError.message : "Failed to send answer.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden py-10">
      <NeuralBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <GlassCard className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <AIAvatar size="sm" isActive />
                <div>
                  <p className="text-sm text-cyan-300">AI Interview Coach</p>
                  <h2 className="text-2xl font-semibold text-white">{session.role}</h2>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between text-gray-300">
                  <span className="flex items-center gap-2">
                    <UserRound className="w-4 h-4 text-cyan-400" />
                    Candidate
                  </span>
                  <span className="text-white">{session.candidateName || "Anonymous"}</span>
                </div>
                <div className="flex items-center justify-between text-gray-300">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    Elapsed
                  </span>
                  <span className="text-white">{formatTime(timeElapsed)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-300">
                  <span>Questions asked</span>
                  <span className="text-white">{session.questionCount} / 4</span>
                </div>
                <div className="flex items-center justify-between text-gray-300">
                  <span>Your answers</span>
                  <span className="text-white">{answerCount}</span>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between mb-2 text-sm">
                  <span className="text-gray-400">Interview progress</span>
                  <span className="text-cyan-300">{Math.round(progressPercent)}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"
                    animate={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-4 h-4 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">Resume Focus</h3>
              </div>
              <p className="text-sm text-gray-300 leading-6 mb-4">
                {session.summary || "The interview is using detected skills and the resume narrative to tailor each question."}
              </p>
              <div className="flex flex-wrap gap-2">
                {session.skills.length > 0 ? (
                  session.skills.slice(0, 12).map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-100 text-xs"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">No explicit skills were extracted from the resume.</span>
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">Latest Coaching</h3>
              </div>

              {feedback ? (
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-green-300 mb-2">Strong</p>
                    <ul className="space-y-2 text-sm text-gray-300">
                      {feedback.strong.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-yellow-300 mb-2">Needs Work</p>
                    <ul className="space-y-2 text-sm text-gray-300">
                      {feedback.weak.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-medium text-cyan-200 mb-2">Model Answer</p>
                    <p className="text-sm text-gray-300 leading-6">{feedback.model_answer}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-400 leading-6">
                  Submit your first answer to unlock targeted coaching on strengths, gaps, and a stronger example response.
                </p>
              )}
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <GlassCard className="p-0 overflow-hidden">
              <div className="border-b border-white/10 px-8 py-6 bg-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                    <MessageSquareText className="w-7 h-7 text-cyan-300" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/70">Current Prompt</p>
                    <h3 className="text-2xl font-semibold text-white mt-1">{currentQuestion}</h3>
                  </div>
                </div>
              </div>

              <div
                ref={chatViewportRef}
                className="max-h-[520px] overflow-y-auto px-8 py-8 space-y-5 bg-gradient-to-b from-white/[0.02] to-transparent"
              >
                {session.transcript.map((entry, index) => (
                  <div
                    key={`${entry.role}-${index}`}
                    className={`flex ${entry.role === "assistant" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-3xl px-5 py-4 shadow-lg ${
                        entry.role === "assistant"
                          ? "bg-white/6 border border-cyan-500/20 text-white"
                          : "bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/20 text-cyan-50"
                      }`}
                    >
                      <p className="text-xs uppercase tracking-[0.18em] mb-2 opacity-70">
                        {entry.role === "assistant" ? "AI Coach" : "You"}
                      </p>
                      <p className="text-sm leading-7">{entry.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 px-8 py-6 bg-white/4">
                <div className="rounded-3xl border border-white/10 bg-black/10 p-4">
                  <textarea
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    placeholder="Type your answer here. Focus on specifics, examples, and impact."
                    className="w-full bg-transparent text-white placeholder:text-gray-500 focus:outline-none resize-none min-h-[140px]"
                    disabled={submitting}
                  />
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <p className="text-xs text-gray-500">
                      Chat-only mode is enabled. Audio and video are intentionally turned off in this version.
                    </p>
                    <div className="flex items-center gap-3">
                      <motion.button
                        type="button"
                        onClick={() => navigate("/resume-upload")}
                        className="px-4 py-3 rounded-2xl border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <RefreshCcw className="w-4 h-4" />
                        Restart
                      </motion.button>
                      <motion.button
                        type="button"
                        onClick={() => void handleSubmitAnswer()}
                        disabled={!answer.trim() || submitting}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/30 flex items-center gap-2"
                        whileHover={{ scale: !answer.trim() || submitting ? 1 : 1.02 }}
                        whileTap={{ scale: !answer.trim() || submitting ? 1 : 0.98 }}
                      >
                        <Send className="w-4 h-4" />
                        {submitting ? "Reviewing..." : "Send Answer"}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
