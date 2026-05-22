import type {
  ChatFeedbackResponse,
  FinalScorecardResponse,
  ResumeParseResult,
  StartInterviewResponse,
} from "./interview";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "Request failed.";
    try {
      const body = await response.json();
      message = body.detail || message;
    } catch {
      // Ignore malformed JSON and use the fallback message.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function parseResume(file: File): Promise<ResumeParseResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/resume/parse`, {
    method: "POST",
    body: formData,
  });

  return parseResponse<ResumeParseResult>(response);
}

export async function startInterview(role: string, resumeText: string): Promise<StartInterviewResponse> {
  const response = await fetch(`${API_BASE_URL}/start`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role,
      resume_text: resumeText,
    }),
  });

  return parseResponse<StartInterviewResponse>(response);
}

export async function sendInterviewAnswer(
  sessionId: string,
  userAnswer: string,
): Promise<ChatFeedbackResponse | FinalScorecardResponse> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session_id: sessionId,
      user_answer: userAnswer,
    }),
  });

  return parseResponse<ChatFeedbackResponse | FinalScorecardResponse>(response);
}

export function buildApiUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  if (path.startsWith("/")) {
    return path;
  }
  return `${API_BASE_URL}${path}`;
}

export async function downloadInterviewReport(reportPath: string): Promise<void> {
  const response = await fetch(buildApiUrl(reportPath));
  if (!response.ok) {
    throw new Error("Report download failed.");
  }

  const blob = await response.blob();
  const blobUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const disposition = response.headers.get("Content-Disposition");
  const filenameMatch = disposition?.match(/filename=\"?([^"]+)\"?/i);
  anchor.href = blobUrl;
  anchor.download = filenameMatch?.[1] ?? "interview_report.pdf";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(blobUrl);
}
