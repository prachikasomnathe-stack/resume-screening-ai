import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  BookOpen, 
  Briefcase, 
  Award, 
  Send, 
  Calendar, 
  Download, 
  Printer, 
  User, 
  Sparkles,
  MessageSquare,
  Bookmark,
  Clock,
  ExternalLink,
  ChevronRight,
  Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCandidateDetails } from '../services/db';
import { chatWithCandidateAI } from '../services/ai';

export const CandidateProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { scheduleInterview, updateStatus, deleteCandidate, addToast } = useApp();

  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Resume Chat Assistant state
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'assistant', text: "Hello! I am your AI Resume Assistant. Ask me anything about this candidate's background, qualifications, or skill gaps." }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Notes state
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState([]);

  // Interview Scheduler state
  const [schedulerOpen, setSchedulerOpen] = useState(false);
  const [meetingFields, setMeetingFields] = useState({
    title: 'Technical Screen Interview',
    scheduled_at: '',
    duration: 45,
    notes: 'Cover technical skills and experience alignment.'
  });

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCandidateDetails(id);
      if (data) {
        setCandidate(data);
        const savedNotes = localStorage.getItem(`talentscan_notes_${id}`);
        if (savedNotes) {
          setNotes(JSON.parse(savedNotes));
        }
      } else {
        addToast('Candidate not found.', 'error');
        navigate('/dashboard');
      }
    } catch (e) {
      console.error(e);
      addToast('Failed to load candidate profile: ' + (e.message || 'Unknown error'), 'error');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, addToast, navigate]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const reply = await chatWithCandidateAI(candidate, candidate.resume_parsed, chatHistory, userMsg);
      setChatHistory(prev => [...prev, { sender: 'assistant', text: reply }]);
    } catch (err) {
      addToast('AI response failed.', 'error');
    } finally {
      setChatLoading(false);
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    const newNote = {
      id: Date.now(),
      text: noteText,
      created_at: new Date().toISOString()
    };

    const updated = [newNote, ...notes];
    setNotes(updated);
    localStorage.setItem(`talentscan_notes_${id}`, JSON.stringify(updated));
    setNoteText('');
    addToast('Note added to candidate profile.', 'success');
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!meetingFields.scheduled_at) {
      addToast('Please pick a date and time.', 'warning');
      return;
    }

    const app = candidate.applications?.[0];
    if (!app) return;

    await scheduleInterview({
      application_id: app.id,
      title: meetingFields.title,
      scheduled_at: meetingFields.scheduled_at,
      duration: Number(meetingFields.duration),
      notes: meetingFields.notes,
      link: 'https://zoom.us/j/9988776655'
    });

    // Automatically transition application status to Interview
    await updateStatus(app.id, 'Interview');
    setSchedulerOpen(false);
    loadDetails(); // reload status
  };

  const handleDownloadSummary = () => {
    const reportText = `TALENTSCAN EVALUATION SHEET
Candidate Name: ${candidate.name}
Email: ${candidate.email}
Phone: ${candidate.phone}
Education: ${candidate.education}
Experience: ${candidate.experience_years} years

ATS Score: ${candidate.applications?.[0]?.ats_score}%
Suitability Rating: ${candidate.applications?.[0]?.suitability_rating}

SUMMARY:
${candidate.summary}
`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${candidate.name.replace(/\s+/g, '_')}_summary.txt`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Summary file downloaded.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-[#272D4D] border-t-purple-500 animate-spin" />
        <span>Syncing candidate profile...</span>
      </div>
    );
  }

  const app = candidate.applications?.[0];
  const resume = candidate.resume_parsed;

  return (
    <div className="space-y-6 animate-fade-in print:p-0">
      {/* Top Navigation */}
      <div className="flex items-center justify-between no-print border-b border-[#272D4D]/40 pb-4">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1 text-sm font-semibold text-gray-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleDownloadSummary}
            className="p-2 rounded-xl border border-[#272D4D] text-gray-400 hover:text-white hover:bg-gray-800/30 transition cursor-pointer"
            title="Download summary"
          >
            <Download className="w-4.5 h-4.5" />
          </button>
          <button 
            onClick={handlePrint}
            className="p-2 rounded-xl border border-[#272D4D] text-gray-400 hover:text-white hover:bg-gray-800/30 transition cursor-pointer"
            title="Print profile"
          >
            <Printer className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to remove this candidate profile?')) {
                deleteCandidate(candidate.id);
                navigate('/dashboard');
              }
            }}
            className="px-3 py-2 rounded-xl border border-red-900/30 bg-red-950/20 text-red-400 text-xs font-bold transition hover:bg-red-900/30 cursor-pointer"
          >
            Remove Profile
          </button>
        </div>
      </div>

      {/* Profile Header Grid */}
      <div className="glass p-6 md:p-8 rounded-2xl border border-[#272D4D]/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-lg print-card">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center font-extrabold text-xl text-white border border-purple-500/20">
            {candidate.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <div>
            <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/20 px-2.5 py-0.5 rounded-md uppercase">
              {app ? app.job_title : 'Candidate'}
            </span>
            <h2 className="text-xl font-bold text-white mt-2">{candidate.name}</h2>
            <div className="flex flex-wrap gap-4 text-xs text-gray-400 mt-2 font-medium">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-600" /> {candidate.email}</span>
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-600" /> {candidate.phone}</span>
            </div>
          </div>
        </div>

        {app && (
          <div className="flex items-center gap-6">
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider block">ATS Score</span>
              <span className={`text-2xl font-black ${
                app.ats_score >= 85 ? 'text-green-400' :
                app.ats_score >= 70 ? 'text-yellow-400' :
                'text-red-400'
              }`}>{app.ats_score}%</span>
            </div>
            <div className="h-10 w-[1px] bg-[#272D4D]/50" />
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider block">Hiring Fit</span>
              <span className="text-sm font-extrabold text-purple-400 mt-1 block">{app.suitability_rating}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main details, timeline and Side helpers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Bio */}
          <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 print-card">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" /> Executive summary bio
            </h4>
            <p className="text-gray-300 text-xs leading-relaxed">{candidate.summary}</p>
          </div>

          {/* Education & Experience parsed list */}
          <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 print-card space-y-6">
            {/* Experience */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2 border-b border-[#272D4D]/35 pb-2">
                <Briefcase className="w-4 h-4 text-cyan-400" /> Work Tenure History
              </h4>
              <div className="space-y-4">
                {resume && resume.experience_json && resume.experience_json.length > 0 ? (
                  resume.experience_json.map((exp, idx) => (
                    <div key={idx} className="relative pl-4 border-l border-purple-500/30 last:border-0 pb-1">
                      <span className="absolute top-1.5 left-0 -translate-x-1/2 w-2 h-2 rounded-full bg-purple-500" />
                      <div className="flex items-center justify-between text-xs mb-1">
                        <strong className="text-white font-bold">{exp.role}</strong>
                        <span className="text-gray-500 font-medium">{exp.duration}</span>
                      </div>
                      <span className="text-[11px] text-purple-400">{exp.company}</span>
                      <p className="text-gray-400 text-xs mt-2 leading-relaxed">{exp.description}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-gray-500">
                    No timeline records parsed. Candidate reports {candidate.experience_years} years of work history.
                  </div>
                )}
              </div>
            </div>

            {/* Education */}
            <div className="pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2 border-b border-[#272D4D]/35 pb-2">
                <BookOpen className="w-4 h-4 text-indigo-400" /> Qualifications & Degrees
              </h4>
              <div className="space-y-3">
                {resume && resume.education_json && resume.education_json.length > 0 ? (
                  resume.education_json.map((edu, idx) => (
                    <div key={idx} className="text-xs">
                      <div className="flex items-center justify-between font-bold text-white mb-1">
                        <span>{edu.degree}</span>
                        <span className="text-gray-500 font-normal">{edu.year}</span>
                      </div>
                      <span className="text-gray-400 text-[11px]">{edu.school}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-gray-400">
                    {candidate.education}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right side widgets: Chat assistant & interview Scheduler */}
        <div className="space-y-6 no-print">
          {/* Resume Chat Assistant */}
          <div className="glass rounded-2xl border border-purple-500/20 bg-[#171B2E] flex flex-col h-[400px] shadow-lg">
            <div className="p-4 border-b border-[#272D4D]/60 flex items-center gap-2 bg-purple-950/10">
              <MessageSquare className="w-4.5 h-4.5 text-purple-400" />
              <h4 className="text-xs font-bold text-white">AI Resume Assistant</h4>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatHistory.map((ch, idx) => (
                <div 
                  key={idx} 
                  className={`max-w-[85%] p-2.5 rounded-xl text-xs leading-relaxed ${
                    ch.sender === 'user' 
                      ? 'ml-auto bg-purple-600 text-white rounded-tr-none' 
                      : 'bg-[#0E1220] border border-[#272D4D] text-gray-300 rounded-tl-none'
                  }`}
                >
                  {ch.text}
                </div>
              ))}
              {chatLoading && (
                <div className="bg-[#0E1220] border border-[#272D4D] max-w-[85%] p-2.5 rounded-xl text-xs text-gray-500 rounded-tl-none animate-pulse">
                  AI is analyzing resume text...
                </div>
              )}
            </div>

            {/* Form Input */}
            <form onSubmit={handleSendChatMessage} className="p-3 border-t border-[#272D4D]/60 flex gap-2">
              <input 
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about candidate experience..."
                className="flex-1 px-3 py-2 rounded-xl border border-[#272D4D] bg-[#0E1220] text-xs text-white focus:outline-none focus:border-purple-500"
              />
              <button 
                type="submit"
                className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Interview Scheduler */}
          <div className="glass p-5 rounded-2xl border border-[#272D4D]/60 shadow-md">
            <h4 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-cyan-400" /> Schedule Zoom Interview
            </h4>

            {schedulerOpen ? (
              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wide mb-1">Title</label>
                  <input 
                    type="text" 
                    value={meetingFields.title}
                    onChange={(e) => setMeetingFields({ ...meetingFields, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wide mb-1">Date & Time</label>
                    <input 
                      type="datetime-local" 
                      value={meetingFields.scheduled_at}
                      onChange={(e) => setMeetingFields({ ...meetingFields, scheduled_at: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#272D4D] bg-[#0B0F19] text-xs text-gray-300 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wide mb-1">Duration (Min)</label>
                    <select 
                      value={meetingFields.duration}
                      onChange={(e) => setMeetingFields({ ...meetingFields, duration: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none"
                    >
                      <option value={30}>30 min</option>
                      <option value={45}>45 min</option>
                      <option value={60}>60 min</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 justify-end mt-4">
                  <button 
                    type="button" 
                    onClick={() => setSchedulerOpen(false)}
                    className="px-3 py-2 rounded-lg border border-gray-700 text-xs font-semibold text-gray-400"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-md"
                  >
                    Confirm Meeting
                  </button>
                </div>
              </form>
            ) : (
              <button 
                onClick={() => setSchedulerOpen(true)}
                className="w-full py-2.5 rounded-xl border border-[#272D4D] hover:bg-gray-800/30 text-xs font-bold text-gray-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Set Interview meeting
              </button>
            )}
          </div>

          {/* Notes Workspace */}
          <div className="glass p-5 rounded-2xl border border-[#272D4D]/60 shadow-md">
            <h4 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
              <Bookmark className="w-4.5 h-4.5 text-indigo-400" /> Recruiter Workspace Notes
            </h4>
            <form onSubmit={handleAddNote} className="mb-4">
              <textarea 
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write interviewer notes about fit, communications..."
                rows={2}
                className="w-full px-3 py-2 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
              />
              <button 
                type="submit"
                className="mt-2 w-full py-2 rounded-xl bg-purple-600/20 border border-purple-500/20 text-xs font-bold text-purple-300 hover:bg-purple-600/35 transition cursor-pointer"
              >
                Save Note
              </button>
            </form>

            <div className="space-y-3 max-h-48 overflow-y-auto">
              {notes.length > 0 ? (
                notes.map(note => (
                  <div key={note.id} className="p-2.5 rounded-lg bg-[#0B0F19]/60 border border-[#272D4D]/40 text-xs text-gray-400">
                    <p className="leading-relaxed">{note.text}</p>
                    <span className="text-[9px] text-gray-500 mt-2 block">
                      {new Date(note.created_at).toLocaleDateString()} at{' '}
                      {new Date(note.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-[11px] text-gray-500 italic">
                  No notes saved for this profile.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
