import { motion } from "motion/react";
import { startTransition, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, Briefcase, CheckCircle, FileText, Sparkles, Upload } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { NeuralBackground } from "./NeuralBackground";
import { parseResume, startInterview } from "../lib/api";
import {
  clearInterviewResult,
  setActiveInterviewSession,
  type ResumeParseResult,
} from "../lib/interview";

export function ResumeUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [role, setRole] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedResume, setParsedResume] = useState<ResumeParseResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyzeResume = async (file: File) => {
    setSelectedFile(file);
    setParsedResume(null);
    setError(null);
    setAnalyzing(true);

    try {
      const parsed = await parseResume(file);
      setParsedResume(parsed);
      toast.success("Resume parsed successfully.");
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Resume parsing failed.";
      setError(message);
      toast.error(message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStartInterview = async () => {
    if (!parsedResume) {
      toast.error("Upload and parse a resume first.");
      return;
    }
    if (!role.trim()) {
      toast.error("Enter the role you want to practice for.");
      return;
    }

    setStarting(true);
    setError(null);

    try {
      const started = await startInterview(role.trim(), parsedResume.resume_text);
      clearInterviewResult();
      setActiveInterviewSession({
        sessionId: started.session_id,
        role: role.trim(),
        candidateName: parsedResume.candidate_name,
        resumeText: parsedResume.resume_text,
        resumeJson: parsedResume.resume_json,
        summary: parsedResume.summary,
        skills: parsedResume.skills,
        questionCount: started.question_count,
        transcript: [{ role: "assistant", content: started.first_question }],
        startedAt: new Date().toISOString(),
      });
      startTransition(() => navigate("/interview"));
    } catch (startError) {
      const message = startError instanceof Error ? startError.message : "Interview could not be started.";
      setError(message);
      toast.error(message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden py-16">
      <NeuralBackground />

      <motion.div
        className="relative z-10 w-full max-w-6xl px-6 mx-auto"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-8">
          <GlassCard className="p-8">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-4">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-cyan-300">No login, no camera, just interview practice</span>
              </div>
              <h2 className="text-4xl font-bold text-white mb-3">Build Your Interview Brief</h2>
              <p className="text-gray-400 max-w-2xl">
                Choose the role you’re preparing for, upload a resume, and we’ll tailor a chat-based mock interview around it.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                  <Briefcase className="w-4 h-4 text-cyan-400" />
                  Target Role
                </label>
                <input
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  placeholder="Example: Frontend Developer, QA Engineer, Python Backend Intern"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void handleAnalyzeResume(file);
                  }
                }}
              />

              <motion.button
                type="button"
                className="w-full border-2 border-dashed border-cyan-500/30 rounded-3xl p-10 text-center hover:border-cyan-500/60 transition-all bg-white/3"
                whileHover={{ scale: 1.01 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <motion.div
                  className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center"
                  animate={{
                    scale: [1, 1.08, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                >
                  <Upload className="w-10 h-10 text-cyan-400" />
                </motion.div>
                <h3 className="text-2xl font-semibold text-white mb-2">
                  {selectedFile ? "Replace Resume" : "Upload Resume"}
                </h3>
                <p className="text-gray-400 mb-4">Click to choose a PDF, DOC, DOCX, or TXT file</p>
                <p className="text-sm text-gray-500">
                  The backend parses the resume and uses it to shape the questions and scoring.
                </p>
              </motion.button>

              {selectedFile && (
                <GlassCard className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold">{selectedFile.name}</h4>
                      <p className="text-gray-400 text-sm">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  {analyzing ? (
                    <motion.div
                      className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                  ) : parsedResume ? (
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  ) : null}
                </GlassCard>
              )}

              {analyzing && (
                <div className="text-center py-3">
                  <p className="text-cyan-400 font-medium">Parsing resume and preparing interview context...</p>
                </div>
              )}

              {error && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              <motion.button
                type="button"
                onClick={() => void handleStartInterview()}
                disabled={!parsedResume || analyzing || starting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                whileHover={{ scale: !parsedResume || analyzing || starting ? 1 : 1.01 }}
                whileTap={{ scale: !parsedResume || analyzing || starting ? 1 : 0.99 }}
              >
                <ArrowRight className="w-5 h-5" />
                {starting ? "Starting Interview..." : "Start Chat Interview"}
              </motion.button>
            </div>
          </GlassCard>

          <GlassCard className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white">Interview Snapshot</h3>
                <p className="text-gray-400 text-sm">The context the coach will use</p>
              </div>
            </div>

            {!parsedResume ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
                Parse a resume to preview the extracted summary, candidate name, and skill clusters before the interview starts.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/80 mb-3">Candidate</p>
                  <h4 className="text-2xl font-semibold text-white mb-2">
                    {parsedResume.candidate_name || "Candidate"}
                  </h4>
                  <p className="text-gray-300 text-sm leading-6">
                    {parsedResume.summary || "No summary section was found, so the interview will lean on detected experience and skills instead."}
                  </p>
                </div>

                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/80 mb-3">Detected Skills</p>
                  <div className="flex flex-wrap gap-3">
                    {parsedResume.skills.length > 0 ? (
                      parsedResume.skills.slice(0, 18).map((skill) => (
                        <span
                          key={skill}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/20 text-cyan-100"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400 text-sm">No explicit skills detected. The coach will rely on the resume narrative.</span>
                    )}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/80 mb-3">What Happens Next</p>
                  <ul className="space-y-3 text-sm text-gray-300">
                    <li>We create an anonymous session on the backend and cache the transcript in memory.</li>
                    <li>Gemini asks four tailored interview questions based on the role and your resume.</li>
                    <li>Each answer gets instant strengths, weak spots, and a better model answer.</li>
                    <li>At the end, you get a scorecard for communication, technical depth, relevance, and confidence.</li>
                  </ul>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      </motion.div>
    </div>
  );
}
