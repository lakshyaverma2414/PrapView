export type TranscriptRole = "assistant" | "user";

export interface TranscriptMessage {
  role: TranscriptRole;
  content: string;
}

export interface ResumeParseResult {
  candidate_name: string | null;
  summary: string | null;
  skills: string[];
  resume_text: string;
  resume_json: Record<string, unknown>;
}

export interface StartInterviewResponse {
  session_id: string;
  first_question: string;
  question_count: number;
}

export interface ChatFeedbackResponse {
  complete: false;
  question_count: number;
  strong: string[];
  weak: string[];
  model_answer: string;
  next_question: string;
}

export interface FinalScorecardResponse {
  complete: true;
  question_count: number;
  communication: number;
  technical_depth: number;
  relevance: number;
  confidence: number;
  transcript: TranscriptMessage[];
  report_url: string | null;
}

export interface ActiveInterviewSession {
  sessionId: string;
  role: string;
  candidateName: string | null;
  resumeText: string;
  resumeJson: Record<string, unknown>;
  summary: string | null;
  skills: string[];
  questionCount: number;
  transcript: TranscriptMessage[];
  startedAt: string;
}

export interface InterviewResultRecord {
  sessionId: string;
  role: string;
  candidateName: string | null;
  summary: string | null;
  skills: string[];
  completedAt: string;
  scorecard: FinalScorecardResponse;
}

const ACTIVE_SESSION_KEY = "ai_mock_interview_active_session";
const RESULT_KEY = "ai_mock_interview_result";

export function getActiveInterviewSession(): ActiveInterviewSession | null {
  const raw = window.sessionStorage.getItem(ACTIVE_SESSION_KEY);
  return raw ? (JSON.parse(raw) as ActiveInterviewSession) : null;
}

export function setActiveInterviewSession(session: ActiveInterviewSession): void {
  window.sessionStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
}

export function clearActiveInterviewSession(): void {
  window.sessionStorage.removeItem(ACTIVE_SESSION_KEY);
}

export function getInterviewResult(): InterviewResultRecord | null {
  const raw = window.sessionStorage.getItem(RESULT_KEY);
  return raw ? (JSON.parse(raw) as InterviewResultRecord) : null;
}

export function setInterviewResult(result: InterviewResultRecord): void {
  window.sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
}

export function clearInterviewResult(): void {
  window.sessionStorage.removeItem(RESULT_KEY);
}
