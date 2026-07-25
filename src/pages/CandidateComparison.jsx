import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Sparkles, 
  CheckCircle, 
  XCircle, 
  ArrowRight,
  UserCheck,
  GitCompare,
  Plus,
  Trophy,
  Download,
  Printer
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CandidateComparison = () => {
  const navigate = useNavigate();
  const { candidates, addToast } = useApp();
  const [selectedIds, setSelectedIds] = useState([]);

  const handleToggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      if (selectedIds.length >= 3) {
        addToast('You can select a maximum of 3 candidates for side-by-side comparison.', 'warning');
        return;
      }
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleClear = () => setSelectedIds([]);
  
  const handlePrint = () => {
    if (selectedIds.length === 0) {
      addToast('Please select candidates first', 'warning');
      return;
    }
    window.print();
  };

  const comparedCandidates = candidates.filter(c => selectedIds.includes(c.id));

  // Determine winners
  const getTopCandidateId = (metric) => {
    if (comparedCandidates.length < 2) return null;
    
    let bestId = null;
    let bestVal = metric === 'missing_skills' ? Infinity : -Infinity;

    comparedCandidates.forEach(c => {
      const app = c.applications?.[0];
      const resume = c.resume_parsed;
      let val = 0;

      switch(metric) {
        case 'ats': val = app?.ats_score || 0; break;
        case 'exp': val = Number(c.experience_years) || 0; break;
        case 'skills': val = resume?.skills_json?.matched?.length || 0; break;
        case 'missing_skills': val = resume?.skills_json?.missing?.length || 0; break;
        default: break;
      }

      if (metric === 'missing_skills') {
        if (val < bestVal) { bestVal = val; bestId = c.id; }
      } else {
        if (val > bestVal) { bestVal = val; bestId = c.id; }
      }
    });
    return bestId;
  };

  const topAts = getTopCandidateId('ats');
  const topExp = getTopCandidateId('exp');
  const topSkills = getTopCandidateId('skills');
  const topMissing = getTopCandidateId('missing_skills');

  // Overall winner calculation
  const overallScores = {};
  comparedCandidates.forEach(c => overallScores[c.id] = 0);
  if (topAts) overallScores[topAts]++;
  if (topExp) overallScores[topExp]++;
  if (topSkills) overallScores[topSkills]++;
  if (topMissing) overallScores[topMissing]++;

  const overallWinnerId = comparedCandidates.length >= 2 
    ? Object.keys(overallScores).reduce((a, b) => overallScores[a] > overallScores[b] ? a : b) 
    : null;

  return (
    <div className="space-y-8 animate-fade-in print:p-0">
      {/* Selection Drawer (Hide on print) */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 shadow-md print:hidden">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4.5 h-4.5 text-purple-400" /> Select Candidates to Compare ({selectedIds.length} / 3)
          </h4>
          <div className="flex items-center gap-3">
            {selectedIds.length > 0 && (
              <>
                <button 
                  onClick={handleClear}
                  className="text-xs font-semibold text-gray-400 hover:text-white transition cursor-pointer px-3 py-1.5 rounded-lg border border-gray-700"
                >
                  Clear
                </button>
                <button 
                  onClick={handlePrint}
                  className="text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 transition cursor-pointer px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Export PDF
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 max-h-60 overflow-y-auto pr-2">
          {candidates.length > 0 ? (
            candidates.map((cand) => {
              const isChecked = selectedIds.includes(cand.id);
              const app = cand.applications?.[0];
              return (
                <div 
                  key={cand.id}
                  onClick={() => handleToggleSelect(cand.id)}
                  className={`p-4 rounded-xl border transition duration-200 cursor-pointer text-left flex flex-col justify-between ${
                    isChecked 
                      ? 'border-purple-500 bg-purple-950/20' 
                      : 'border-[#272D4D]/60 bg-[#0E1220]/40 hover:border-[#272D4D] hover:bg-[#171B2E]/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white truncate max-w-40">{cand.name}</span>
                      <input 
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded border-gray-600 text-purple-600 focus:ring-0 cursor-pointer pointer-events-none"
                      />
                    </div>
                  </div>
                  {app && (
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#272D4D]/30">
                      <span className="text-[10px] text-gray-400 truncate max-w-28">{app.job_title}</span>
                      <span className={`text-[10px] font-bold ${
                        app.ats_score >= 85 ? 'text-green-400' :
                        app.ats_score >= 70 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>{app.ats_score}%</span>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="col-span-4 text-center py-6 text-xs text-gray-500">
              No candidates found. Screen resumes first.
            </div>
          )}
        </div>
      </div>

      {/* Side by Side Matrix */}
      {comparedCandidates.length > 0 ? (
        <div className="glass p-6 md:p-8 rounded-2xl border border-[#272D4D]/60 shadow-lg overflow-x-auto print:border-none print:shadow-none print:p-0">
          <div className="min-w-[800px]">
            {/* Headers row */}
            <div className="grid grid-cols-4 border-b border-[#272D4D]/50 pb-6 mb-6">
              <div className="font-extrabold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <GitCompare className="w-5 h-5 text-cyan-400" /> Benchmark Matrix
              </div>
              {comparedCandidates.map((cand) => (
                <div key={cand.id} className="px-4 text-center relative">
                  {overallWinnerId === cand.id && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-yellow-500/20 border border-yellow-500 text-yellow-500 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-[0_0_15px_rgba(234,179,8,0.3)]">
                      <Trophy className="w-3 h-3" /> TOP PICK
                    </div>
                  )}
                  <h4 className={`font-bold text-md mb-1 ${overallWinnerId === cand.id ? 'text-yellow-400' : 'text-white'}`}>{cand.name}</h4>
                  <span className="text-[10px] text-gray-500 block">{cand.email}</span>
                </div>
              ))}
              {[...Array(3 - comparedCandidates.length)].map((_, idx) => (
                <div key={idx} className="px-4 text-center text-gray-700 text-xs italic flex items-center justify-center">Empty Spot</div>
              ))}
            </div>

            {/* Matrix Rows */}
            <div className="space-y-6">
              {/* Applied Position */}
              <div className="grid grid-cols-4 items-center py-2 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400">Target Role</span>
                {comparedCandidates.map(c => (
                  <div key={c.id} className="px-4 text-center text-xs text-white">
                    {c.applications?.[0]?.job_title || 'N/A'}
                  </div>
                ))}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* AI Recommendation */}
              <div className="grid grid-cols-4 items-center py-2 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400">AI Recommendation</span>
                {comparedCandidates.map(c => {
                  const rating = c.applications?.[0]?.suitability_rating || 'Neutral';
                  return (
                    <div key={c.id} className="px-4 text-center">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                        rating === 'Strong Hire' ? 'border-green-500/20 bg-green-950/20 text-green-400' :
                        rating === 'Hire' ? 'border-cyan-500/20 bg-cyan-950/20 text-cyan-400' :
                        rating === 'Neutral' ? 'border-yellow-500/20 bg-yellow-950/20 text-yellow-400' :
                        'border-red-500/20 bg-red-950/20 text-red-400'
                      }`}>{rating}</span>
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* ATS Score */}
              <div className="grid grid-cols-4 items-center py-2 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400">ATS Score</span>
                {comparedCandidates.map(c => {
                  const score = c.applications?.[0]?.ats_score || 0;
                  const isTop = c.id === topAts;
                  return (
                    <div key={c.id} className={`px-4 text-center ${isTop ? 'bg-green-900/10 py-2 rounded-lg border border-green-500/20' : ''}`}>
                      <span className={`text-sm font-black px-2.5 py-1 rounded-full ${
                        score >= 85 ? 'text-green-400' : score >= 70 ? 'text-yellow-400' : 'text-red-400'
                      }`}>{score}%</span>
                      {isTop && <CheckCircle className="w-3.5 h-3.5 text-green-500 mx-auto mt-1" />}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Experience Years */}
              <div className="grid grid-cols-4 items-center py-2 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400">Experience</span>
                {comparedCandidates.map(c => {
                  const isTop = c.id === topExp;
                  return (
                    <div key={c.id} className={`px-4 text-center text-xs text-white ${isTop ? 'bg-green-900/10 py-2 rounded-lg border border-green-500/20' : ''}`}>
                      {c.experience_years} years ({c.applications?.[0]?.experience_match || 'Moderate'})
                      {isTop && <CheckCircle className="w-3.5 h-3.5 text-green-500 mx-auto mt-1" />}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Matched Skills */}
              <div className="grid grid-cols-4 items-center py-4 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400 self-start mt-1">Matched Skills</span>
                {comparedCandidates.map(c => {
                  const skills = c.resume_parsed?.skills_json?.matched || [];
                  const isTop = c.id === topSkills;
                  return (
                    <div key={c.id} className={`px-4 text-xs ${isTop ? 'bg-green-900/10 p-3 rounded-lg border border-green-500/20' : 'px-3'}`}>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {skills.length > 0 ? skills.map((s, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-[9px] text-green-300">
                            {s}
                          </span>
                        )) : <span className="text-gray-500 text-[10px]">None recorded</span>}
                      </div>
                      {isTop && <CheckCircle className="w-3.5 h-3.5 text-green-500 mx-auto mt-2" />}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Missing Skills */}
              <div className="grid grid-cols-4 items-center py-4 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400 self-start mt-1">Missing Skills</span>
                {comparedCandidates.map(c => {
                  const missing = c.resume_parsed?.skills_json?.missing || [];
                  const isTop = c.id === topMissing; // lowest is best
                  return (
                    <div key={c.id} className={`px-4 text-xs ${isTop ? 'bg-green-900/10 p-3 rounded-lg border border-green-500/20' : 'px-3'}`}>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {missing.length > 0 ? missing.map((s, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-[9px] text-red-300">
                            {s}
                          </span>
                        )) : <span className="text-gray-500 text-[10px]">None missing</span>}
                      </div>
                      {isTop && <CheckCircle className="w-3.5 h-3.5 text-green-500 mx-auto mt-2" />}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Strengths */}
              <div className="grid grid-cols-4 items-center py-4 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400 self-start mt-1">Strengths</span>
                {comparedCandidates.map(c => {
                  const strengths = c.resume_parsed?.skills_json?.strengths || [];
                  return (
                    <div key={c.id} className="px-4 text-[10px] text-gray-300 space-y-1.5 text-left">
                      {strengths.length > 0 ? strengths.map((s, i) => (
                        <div key={i} className="flex gap-1.5 items-start">
                          <CheckCircle className="w-3 h-3 text-green-500 shrink-0 mt-0.5" />
                          <span className="leading-tight">{s}</span>
                        </div>
                      )) : <span className="text-gray-500 italic">No data</span>}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Weaknesses */}
              <div className="grid grid-cols-4 items-center py-4 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400 self-start mt-1">Weaknesses</span>
                {comparedCandidates.map(c => {
                  const weaknesses = c.resume_parsed?.skills_json?.weaknesses || [];
                  return (
                    <div key={c.id} className="px-4 text-[10px] text-gray-300 space-y-1.5 text-left">
                      {weaknesses.length > 0 ? weaknesses.map((w, i) => (
                        <div key={i} className="flex gap-1.5 items-start">
                          <XCircle className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                          <span className="leading-tight">{w}</span>
                        </div>
                      )) : <span className="text-gray-500 italic">No data</span>}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Education Level */}
              <div className="grid grid-cols-4 items-center py-4 border-b border-[#272D4D]/20 print:break-inside-avoid">
                <span className="text-xs font-bold text-gray-400 self-start mt-1">Education</span>
                {comparedCandidates.map(c => {
                  const edus = c.resume_parsed?.education_json || [];
                  return (
                    <div key={c.id} className="px-4 text-[10px] text-gray-300 space-y-2 text-left">
                      {edus.length > 0 ? edus.map((edu, i) => (
                        <div key={i} className="border-l-2 border-indigo-500/50 pl-2">
                          <strong className="text-indigo-300 block">{edu.degree}</strong>
                          <span className="text-gray-400 block">{edu.school} ({edu.year})</span>
                        </div>
                      )) : <span className="text-gray-400">{c.education}</span>}
                    </div>
                  );
                })}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>

              {/* Actions row (Hide on print) */}
              <div className="grid grid-cols-4 items-center pt-4 print:hidden">
                <span className="text-xs font-bold text-gray-400">Detail Profile</span>
                {comparedCandidates.map(c => (
                  <div key={c.id} className="px-4 text-center">
                    <button 
                      onClick={() => navigate(`/dashboard/candidates/${c.id}`)}
                      className="px-4 py-2 rounded-xl bg-gradient-brand text-xs font-bold text-white shadow-md hover:opacity-95 transition cursor-pointer"
                    >
                      Open Profile
                    </button>
                  </div>
                ))}
                {[...Array(3 - comparedCandidates.length)].map((_, i) => <div key={i} />)}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-24 border border-dashed border-[#272D4D] rounded-2xl text-gray-500">
          Select at least one candidate card above to start compiling the benchmark matrix.
        </div>
      )}
    </div>
  );
};

