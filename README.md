# AI Mock Interview Coach

This workspace now has:

- a Python `FastAPI` backend with a 4-layer architecture
- resume parsing for `PDF`, `DOC`, `DOCX`, and `TXT`
- in-memory interview session caching
- Gemini-based question generation, feedback, and final scoring
- downloadable PDF report generation after interview completion
- a chat-first frontend flow in `Futuristic AI Interview Platform UI`

## Backend

Install Python dependencies:

```powershell
python -m pip install -r requirements.txt
```

Set your Gemini key in the shell:

```powershell
$env:GEMINI_API_KEY="your_key_here"
```

Optional model overrides:

```powershell
$env:GEMINI_MODEL="gemini-2.5-pro"
$env:GEMINI_FALLBACK_MODELS="gemini-3.5-flash,gemini-2.5-flash,gemini-2.0-flash"
```

Start the API server:

```powershell
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

## Frontend

In a second terminal:

```powershell
cd "Futuristic AI Interview Platform UI"
npm install
npm run dev
```

The frontend defaults to `http://localhost:8000` for the API. If needed, set:

```powershell
$env:VITE_API_BASE_URL="http://localhost:8000"
```

## Main Flow

1. Open `http://localhost:5173`
2. Go to `Resume Upload`
3. Enter a target role
4. Upload a resume
5. Start the chat interview
6. Complete the 4-question interview, review analytics, and download the PDF report

## Resume Parser CLI

The standalone parser is still available:

```powershell
python resume_parser.py testing\manual-testing-fresher-resume.doc -o output.json
```
