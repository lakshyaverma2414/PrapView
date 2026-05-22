# Application Routes

## Route Structure

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | LandingPage | Hero landing page with features |
| `/login` | LoginPage | Authentication screen |
| `/dashboard` | Dashboard | Main dashboard with stats |
| `/resume-upload` | ResumeUpload | Upload and analyze resume |
| `/ai-loading` | AILoadingScreen | AI preparation loading |
| `/interview-lobby` | InterviewLobby | Pre-interview setup |
| `/interview` | LiveInterview | Main interview interface |
| `/analytics` | Analytics | Post-interview analytics |
| `/*` | Redirect | Redirects to landing page |

## User Journey Flow

```
┌─────────────┐
│   Landing   │
│     (/)     │
└──────┬──────┘
       │ "Start Interview"
       ▼
┌─────────────┐
│  Dashboard  │
│ (/dashboard)│
└──────┬──────┘
       │ "Start New Interview"
       ▼
┌─────────────────┐
│  Resume Upload  │
│ (/resume-upload)│
└────────┬────────┘
       │ Auto-transition after upload
       ▼
┌─────────────────┐
│   AI Loading    │
│  (/ai-loading)  │
└────────┬────────┘
       │ Auto-transition after 7.5s
       ▼
┌─────────────────┐
│Interview Lobby  │
│(/interview-lobby)│
└────────┬────────┘
       │ "Start Interview"
       ▼
┌─────────────────┐
│ Live Interview  │
│  (/interview)   │
└────────┬────────┘
       │ "End Interview" or Complete
       ▼
┌─────────────────┐
│   Analytics     │
│  (/analytics)   │
└────────┬────────┘
       │ "Retry" or "Dashboard"
       ▼
   [Loop Back]
```

## Alternative Paths

- **Login Button** (from Landing) → `/login` → `/dashboard`
- **Dashboard Navigation** → Access any section via sidebar
- **End Interview Early** → Skip to `/analytics`
- **Retry Interview** (from Analytics) → Back to `/resume-upload`

## Navigation Components

### Sidebar (Dashboard)
- Dashboard (active)
- Interviews
- Analytics
- Resume → `/resume-upload`
- Settings

### CTA Buttons
- **Landing**: "Start Interview" → `/dashboard`
- **Dashboard**: "Start New Interview" → `/resume-upload`
- **Resume Upload**: "Continue" → `/ai-loading`
- **Interview Lobby**: "Start Interview" → `/interview`
- **Live Interview**: "End Interview" → `/analytics`
- **Analytics**: 
  - "Dashboard" → `/dashboard`
  - "Retry Interview" → `/resume-upload`

## Auto-Transitions

1. **AI Loading Screen**: Automatically transitions to Interview Lobby after completion
2. **Form Submissions**: Smooth navigation on successful actions
3. **Interview Completion**: Auto-navigates to Analytics

## 404 Handling

All undefined routes redirect to `/` (Landing Page)
