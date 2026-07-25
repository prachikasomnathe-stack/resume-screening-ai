import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  FileText, 
  Sparkles, 
  Cpu, 
  CheckCircle2, 
  AlertCircle,
  Copy,
  Download,
  ExternalLink,
  ChevronRight,
  Layers,
  Award,
  RefreshCw
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { screenResumeAI } from '../services/ai';
import Tesseract from 'tesseract.js';
import * as mammoth from 'mammoth';

export const ResumeScreening = () => {
  const navigate = useNavigate();
  const { jobs, processScreening, uploadResumeFile, addToast } = useApp();

  const [selectedJobId, setSelectedJobId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [rawFile, setRawFile] = useState(null);
  
  // Screening workflow states
  const [screening, setScreening] = useState(false);
  const [step, setStep] = useState(0); // 0: Idle, 1: Reading, 2: AI Parsing, 3: Indexing, 4: Complete
  const [result, setResult] = useState(null);

  const fileInputRef = useRef(null);

  const steps = [
    'Idle',
    'Extracting document content...',
    'Running OpenAI parser...',
    'Indexing ATS alignment scores...',
    'Compiling evaluation report'
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const handleFile = async (file) => {
    if (rawFile && rawFile.name === file.name && rawFile.size === file.size) {
      addToast('File already uploaded.', 'info');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addToast('File size exceeds 5MB limit.', 'error');
      return;
    }

    setFileName(file.name);
    setRawFile(file);
    setStep(1);
    
    // Check file type
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'txt') {
      const reader = new FileReader();
      reader.onload = (event) => {
        setResumeText(event.target.result);
        setStep(0);
      };
      reader.readAsText(file);
    } else if (ext === 'docx') {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const arrayBuffer = event.target.result;
          const result = await mammoth.extractRawText({ arrayBuffer });
          setResumeText(result.value);
        } catch (e) {
          console.error(e);
          addToast('Failed to extract text from DOCX.', 'error');
          setResumeText('');
          setFileName('');
          setRawFile(null);
        } finally {
          setStep(0);
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (ext === 'pdf') {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const typedarray = new Uint8Array(event.target.result);
          if (window.pdfjsLib) {
            const pdf = await window.pdfjsLib.getDocument({ data: typedarray }).promise;
            let text = '';
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              text += content.items.map(item => item.str).join(' ') + '\n';
            }
            if (!text.trim()) {
              addToast('Scanned PDF detected. Running OCR, this may take a moment...', 'info');
              let ocrText = '';
              for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                await page.render({ canvasContext: context, viewport: viewport }).promise;
                
                const result = await Tesseract.recognize(canvas, 'eng');
                ocrText += result.data.text + '\n';
              }
              if (!ocrText.trim()) throw new Error('OCR failed to extract readable text.');
              setResumeText(ocrText);
            } else {
              setResumeText(text);
            }
          } else {
            throw new Error('PDF extraction library (PDF.js) is not loaded.');
          }
        } catch (e) {
          console.error(e);
          addToast(e.message || 'Failed to extract text from PDF document.', 'error');
          setResumeText('');
          setFileName('');
          setRawFile(null);
        } finally {
          setStep(0);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      addToast('Unsupported file format. Please upload PDF, DOCX, or TXT.', 'error');
      setResumeText('');
      setFileName('');
      setRawFile(null);
      setStep(0);
    }
  };

  const handleStartScreening = async () => {
    console.log("--- START: Screening Process ---");
    if (!selectedJobId) {
      console.warn("Screening aborted: No job selected.");
      addToast('Please select a target job position.', 'warning');
      return;
    }
    if (!resumeText) {
      console.warn("Screening aborted: No resume text/file.");
      addToast('Please upload a file or paste resume text.', 'warning');
      return;
    }

    const job = jobs.find(j => j.id === selectedJobId);
    if (!job) {
      console.warn("Screening aborted: Selected job not found in state.");
      return;
    }
    console.log("Job selected:", job);

    setScreening(true);
    setStep(2);

    try {
      // Upload raw file if present
      let resolvedUrl = fileName || 'Uploaded_Document.pdf';
      if (rawFile) {
        try {
          console.log("Uploading raw file to Supabase storage:", rawFile.name);
          resolvedUrl = await uploadResumeFile(rawFile);
          console.log("File uploaded successfully. URL:", resolvedUrl);
        } catch (uploadErr) {
          console.error('Supabase storage upload failed:', uploadErr);
        }
      } else {
        console.log("No raw file provided. Using default/fallback URL:", resolvedUrl);
      }

      // Step 2: OpenAI API parsing
      setStep(3);
      
      try {
        console.log("Invoking AI screening with resume text...");
        const analysis = await screenResumeAI(resumeText, job);
        console.log("AI analysis result:", analysis);
        setStep(4);
        
        // Construct candidate payload
        const candPayload = {
          name: analysis.name || 'Jane Doe',
          email: analysis.email || 'jane@example.com',
          phone: analysis.phone || '+1 555-0199',
          education: analysis.education || 'N/A',
          experience_years: analysis.experience_years || 0,
          summary: analysis.summary || '',
          resume_url: resolvedUrl
        };
        console.log("Constructed candPayload:", candPayload);

        const appPayload = {
          job_id: job.id,
          ats_score: analysis.ats_score || 70,
          suitability_rating: analysis.suitability_rating || 'Neutral',
          experience_match: analysis.experience_match || 'Moderate',
          education_match: analysis.education_match || 'Matched',
          skill_match: analysis.ats_score || 70
        };
        console.log("Constructed appPayload:", appPayload);

        const resumePayload = {
          parsed_text: resumeText,
          education_json: analysis.education_json || [],
          experience_json: analysis.experience_json || [],
          projects_json: analysis.projects_json || [],
          certificates_json: analysis.certificates_json || [],
          languages_json: analysis.languages_json || [],
          skills_json: {
            matched: analysis.skills_matched || [],
            missing: analysis.skills_missing || [],
            extra: analysis.skills_extra || [],
            strengths: analysis.strengths || [],
            weaknesses: analysis.weaknesses || [],
            interview_questions: analysis.interview_questions || []
          }
        };
        console.log("Constructed resumePayload:", resumePayload);

        // Save to Context
        let savedCand = null;
        try {
          console.log("Calling processScreening...");
          savedCand = await processScreening(candPayload, appPayload, resumePayload);
          console.log("processScreening returned:", savedCand);
        } catch (saveErr) {
          console.error('Failed to persist screening result:', saveErr);
          addToast('Warning: unable to save screening to DB (dev mode).', 'warning');
        }

        setResult({
          candidate: savedCand,
          analysis
        });
        setScreening(false);
        setStep(0);
        console.log("--- END: Screening Process (Success) ---");
      } catch (e) {
        console.error("AI screening failed with error:", e);
        addToast('AI screening failed. Check settings key.', 'error');
        setScreening(false);
        setStep(0);
      }
    } catch (err) {
      console.error("Screening pipeline failed with error:", err);
      addToast('Screening pipeline failed.', 'error');
      setScreening(false);
      setStep(0);
    }
  };

  const handleCopyQuestions = (questions) => {
    if (!questions) return;
    navigator.clipboard.writeText(questions.join('\n'));
    addToast('Interview questions copied to clipboard!', 'success');
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const { analysis } = result;
    const reportText = `TALENTSCAN AI EVALUATION REPORT
Candidate Name: ${analysis.name}
Email: ${analysis.email}
ATS Match Score: ${analysis.ats_score}%
Suitability Rating: ${analysis.suitability_rating}

SUMMARY BIO:
${analysis.summary}

SKILLS AUDIT:
Matched Skills: ${analysis.skills_matched?.join(', ')}
Missing Skills: ${analysis.skills_missing?.join(', ')}
Extra Competencies: ${analysis.skills_extra?.join(', ')}

STRENGTHS:
${analysis.strengths?.map(s => `- ${s}`).join('\n')}

WEAKNESSES / GAPS:
${analysis.weaknesses?.map(w => `- ${w}`).join('\n')}

SUGGESTED INTERVIEW QUESTIONS:
${analysis.interview_questions?.map((q, idx) => `${idx + 1}. ${q}`).join('\n')}
`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${analysis.name.replace(/\s+/g, '_')}_evaluation_report.txt`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Report document downloaded.', 'success');
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Selector and Uploader Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configurations panel */}
        <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 space-y-5">
          <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5">
            <Layers className="w-4.5 h-4.5 text-purple-400" /> Screening Settings
          </h4>

          {/* Job select */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Target Job Opening</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="">Select a role...</option>
              {jobs.map(j => <option key={j.id} value={j.id}>{j.title} ({j.department})</option>)}
            </select>
          </div>

          {/* Paste fallback */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Resume Plain Text (Optional)</label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={6}
              className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
              placeholder="Paste CV text content directly if not uploading a file..."
            />
          </div>

          <button
            onClick={handleStartScreening}
            disabled={screening || !selectedJobId || (!resumeText && !fileName)}
            className="w-full py-3 rounded-xl bg-gradient-brand text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-40 cursor-pointer"
          >
            <Cpu className="w-4 h-4" /> Start AI Evaluation
          </button>
        </div>

        {/* Upload Zone */}
        <div className="lg:col-span-2 flex flex-col">
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 border-2 border-dashed border-[#272D4D] hover:border-purple-500/60 bg-[#0E1220]/20 hover:bg-[#171B2E]/20 rounded-2xl flex flex-col items-center justify-center p-8 text-center cursor-pointer transition"
          >
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.txt,.docx"
              className="hidden"
            />
            
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-4">
              <Upload className="w-8 h-8" />
            </div>

            {fileName ? (
              <div>
                <h5 className="text-white font-bold text-sm mb-1">{fileName}</h5>
                <span className="text-gray-500 text-xs">Ready for AI processing</span>
              </div>
            ) : (
              <div>
                <h5 className="text-white font-bold text-sm mb-1">Drag and drop candidate resume</h5>
                <p className="text-gray-500 text-xs">Supports PDF, DOCX, or TXT formats (Max size: 5MB)</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress pipeline overlay */}
      {screening && (
        <div className="glass p-6 rounded-2xl border border-purple-500/20 bg-[#171B2E] flex flex-col items-center justify-center py-10 shadow-xl">
          <RefreshCw className="w-8 h-8 animate-spin text-purple-500 mb-4" />
          <h4 className="text-sm font-bold text-white mb-1">Processing Screening Engine</h4>
          <span className="text-purple-400 text-xs">{steps[step]}</span>
          
          <div className="w-full max-w-md bg-purple-500/20 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
        </div>
      )}

      {/* Result presentation */}
      {result && (
        <div className="glass p-6 md:p-8 rounded-2xl border border-purple-500/20 bg-[#171B2E]/60 shadow-xl space-y-8 animate-slide-up relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 blur-3xl rounded-full" />
          
          {/* Top header stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#272D4D]/60 pb-6 gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-950/20 px-2 py-0.5 rounded-md">
                Screening Completed
              </span>
              <h3 className="text-xl font-extrabold text-white mt-2">{result.analysis.name}</h3>
              <p className="text-gray-400 text-xs mt-0.5">{result.analysis.email} • {result.analysis.phone}</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">ATS Score</span>
                <h4 className="text-3xl font-black text-cyan-400 mt-1">{result.analysis.ats_score}%</h4>
              </div>
              <div className="h-10 w-[1px] bg-[#272D4D]/60" />
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Hiring Fit</span>
                <h4 className="text-sm font-extrabold text-purple-400 mt-1.5">{result.analysis.suitability_rating}</h4>
              </div>
            </div>
          </div>

          {/* Structured summaries */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Summary bio */}
              <div>
                <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-400" /> Professional Summary
                </h4>
                <p className="text-gray-300 text-xs leading-relaxed">{result.analysis.summary}</p>
              </div>

              {/* Skills breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#272D4D]/30">
                <div>
                  <h5 className="text-xs font-bold text-green-400 mb-2">Matched Skills</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {result.analysis.skills_matched?.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded bg-[#0E1220] border border-green-500/20 text-[10px] text-green-300">
                        {s}
                      </span>
                    )) || <span className="text-xs text-gray-500">None detected</span>}
                  </div>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-red-400 mb-2">Missing Skills</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {result.analysis.skills_missing?.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded bg-[#0E1220] border border-red-500/20 text-[10px] text-red-300">
                        {s}
                      </span>
                    )) || <span className="text-xs text-gray-500">None detected</span>}
                  </div>
                </div>
              </div>

              {/* SWOT bullet list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#272D4D]/30">
                <div>
                  <h5 className="text-xs font-bold text-white mb-3">Key Strengths</h5>
                  <ul className="space-y-2">
                    {result.analysis.strengths?.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-300 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    )) || <span className="text-xs text-gray-500">No details extracted</span>}
                  </ul>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-white mb-3">Gaps & Weaknesses</h5>
                  <ul className="space-y-2">
                    {result.analysis.weaknesses?.map((w, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-300 leading-relaxed">
                        <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </li>
                    )) || <span className="text-xs text-gray-500">No details extracted</span>}
                  </ul>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel & Interview prompts */}
            <div className="space-y-6 lg:border-l lg:border-[#272D4D]/40 lg:pl-6">
              <div>
                <h5 className="text-xs font-bold text-white mb-3">Suggested Interview Questions</h5>
                <div className="space-y-3 mb-4">
                  {result.analysis.interview_questions?.map((q, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#0B0F19] border border-[#272D4D] text-xs text-gray-300 leading-relaxed">
                      {q}
                    </div>
                  )) || <span className="text-xs text-gray-500">None suggested</span>}
                </div>
                {result.analysis.interview_questions && (
                  <button 
                    onClick={() => handleCopyQuestions(result.analysis.interview_questions)}
                    className="w-full py-2.5 rounded-xl border border-[#272D4D] hover:bg-gray-800/30 text-xs font-bold text-gray-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy All Questions
                  </button>
                )}
              </div>

              <div className="pt-6 border-t border-[#272D4D]/35 flex flex-col gap-3">
                <button
                  onClick={handleDownloadReport}
                  className="w-full py-3 rounded-xl bg-gradient-brand text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2 transition cursor-pointer hover:opacity-95"
                >
                  <Download className="w-4 h-4" /> Download Report
                </button>
                <button
                disabled={!result.candidate}
                onClick={() => navigate(`/dashboard/candidates/${result.candidate?.id}`)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold shadow-lg shadow-cyan-500/20 transition cursor-pointer flex justify-center items-center gap-2 ${
                  !result.candidate ? 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50' : 'bg-cyan-600 hover:bg-cyan-500 text-white hover:-translate-y-0.5'
                }`}
              >
                Go to Candidate Profile <ChevronRight className="w-4 h-4" />
              </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
