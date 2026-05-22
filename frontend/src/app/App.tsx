import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { LandingPage } from "./components/LandingPage";
import { LoginPage } from "./components/LoginPage";
import { Dashboard } from "./components/Dashboard";
import { ResumeUpload } from "./components/ResumeUpload";
import { AILoadingScreen } from "./components/AILoadingScreen";
import { InterviewLobby } from "./components/InterviewLobby";
import { LiveInterview } from "./components/LiveInterview";
import { Analytics } from "./components/Analytics";

export default function App() {
  return (
    <div className="dark size-full">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(20, 15, 40, 0.95)",
            border: "1px solid rgba(0, 255, 255, 0.2)",
            color: "#f0f0ff",
            backdropFilter: "blur(12px)",
          },
        }}
      />
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume-upload" element={<ResumeUpload />} />
          <Route path="/ai-loading" element={<AILoadingScreen />} />
          <Route path="/interview-lobby" element={<InterviewLobby />} />
          <Route path="/interview" element={<LiveInterview />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </div>
  );
}
