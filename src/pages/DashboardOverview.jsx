import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { 
  Briefcase, 
  Users, 
  Award, 
  TrendingUp, 
  Plus, 
  FileText, 
  GitCompare, 
  Calendar, 
  ArrowRight,
  Cpu,
  RefreshCw,
  Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DashboardOverview = () => {
  const navigate = useNavigate();
  const { 
    currentUser, 
    jobs, 
    candidates, 
    interviews, 
    activityLogs, 
    analytics, 
    dbLoading,
    refreshDatabase 
  } = useApp();

  const [insight, setInsight] = useState('');

  // Compile AI insights on startup based on candidate count
  useEffect(() => {
    if (candidates.length === 0) {
      setInsight('No candidate resumes screened yet. Please head to the "Resume Screening" panel to process your first application.');
      return;
    }

    const hires = candidates.filter(c => 
      c.applications?.some(a => a.suitability_rating === 'Strong Hire' || a.suitability_rating === 'Hire')
    );
    const avgScore = candidates.reduce((acc, curr) => {
      const app = curr.applications?.[0];
      return acc + (app ? app.ats_score : 70);
    }, 0) / candidates.length;

    if (avgScore >= 80) {
      setInsight(`Great news! The current candidate pool aligns strongly with your open positions (Average ATS score: ${Math.round(avgScore)}%). We recommend scheduling technical interviews for your Top Hires.`);
    } else {
      setInsight("The current candidate pool is slightly under the required experience thresholds. Try refining your job descriptions in 'Job Openings' or adding key frameworks to the Target Stack requirements.");
    }
  }, [candidates]);

  const recentCands = useMemo(() => candidates.slice(0, 5), [candidates]);
  const recentLogs = useMemo(() => activityLogs.slice(0, 5), [activityLogs]);

  if (dbLoading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
        <span>Syncing platform analytics...</span>
      </div>
    );
  }

  const metrics = analytics?.metrics || {
    totalScreened: 0,
    activeJobs: 0,
    avgATS: 0,
    conversionRate: 0
  };


  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-cyan-900/20 border border-[#272D4D]/50 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-2xl rounded-full" />
        <div>
          <h2 className="text-2xl font-extrabold text-white">Welcome back, {currentUser?.full_name || 'Emma'}!</h2>
          <p className="text-gray-400 text-sm mt-1">Here is a summary of today's resume screening metrics and candidate pipelines.</p>
        </div>
        <button 
          onClick={refreshDatabase}
          className="px-4 py-2 rounded-xl border border-[#272D4D] hover:bg-gray-800/30 text-xs font-semibold text-gray-300 flex items-center gap-1.5 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Force Sync
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button 
          onClick={() => navigate('/dashboard/jobs')}
          className="glass p-5 rounded-2xl border border-[#272D4D]/50 hover:border-purple-500/40 flex items-center gap-4 text-left transition duration-300 cursor-pointer shadow-md group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
            <Plus className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition">Create Job Position</h4>
            <p className="text-gray-500 text-xs mt-1">Define descriptions & stack requirements</p>
          </div>
        </button>

        <button 
          onClick={() => navigate('/dashboard/screener')}
          className="glass p-5 rounded-2xl border border-[#272D4D]/50 hover:border-cyan-500/40 flex items-center gap-4 text-left transition duration-300 cursor-pointer shadow-md group"
        >
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition">Screen Resumes</h4>
            <p className="text-gray-500 text-xs mt-1">Parse PDF, DOCX, and TXT files</p>
          </div>
        </button>

        <button 
          onClick={() => navigate('/dashboard/compare')}
          className="glass p-5 rounded-2xl border border-[#272D4D]/50 hover:border-indigo-500/40 flex items-center gap-4 text-left transition duration-300 cursor-pointer shadow-md group"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white group-hover:text-indigo-300 transition">Compare Fits</h4>
            <p className="text-gray-500 text-xs mt-1">benchmark side-by-side matrices</p>
          </div>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass p-5 rounded-2xl border border-[#272D4D]/60 shadow-md">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Screened Candidates</span>
            <Users className="w-4.5 h-4.5 text-purple-400" />
          </div>
          <h3 className="text-2xl font-extrabold text-white">{metrics.totalScreened}</h3>
          <span className="text-purple-400 text-[10px] font-bold">100% Parsed accuracy</span>
        </div>

        <div className="glass p-5 rounded-2xl border border-[#272D4D]/60 shadow-md">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Job Openings</span>
            <Briefcase className="w-4.5 h-4.5 text-cyan-400" />
          </div>
          <h3 className="text-2xl font-extrabold text-white">{metrics.activeJobs}</h3>
          <span className="text-cyan-400 text-[10px] font-bold">Across departments</span>
        </div>

        <div className="glass p-5 rounded-2xl border border-[#272D4D]/60 shadow-md">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Average ATS Score</span>
            <Award className="w-4.5 h-4.5 text-indigo-400" />
          </div>
          <h3 className="text-2xl font-extrabold text-white">{metrics.avgATS}%</h3>
          <span className="text-indigo-400 text-[10px] font-bold">Candidate match mean</span>
        </div>

        <div className="glass p-5 rounded-2xl border border-[#272D4D]/60 shadow-md">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Interview Offer Rate</span>
            <TrendingUp className="w-4.5 h-4.5 text-green-400" />
          </div>
          <h3 className="text-2xl font-extrabold text-white">{metrics.conversionRate}%</h3>
          <span className="text-green-400 text-[10px] font-bold">Shortlist Conversion</span>
        </div>
      </div>

      {/* Main Charts & insights layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts block */}
        <div className="lg:col-span-2 space-y-6">
          {/* Weekly Trends */}
          <div className="glass p-6 rounded-2xl border border-[#272D4D]/60">
            <h4 className="text-sm font-bold text-white mb-4">Weekly Resume Screening Uploads</h4>
            <div className="h-64">
              {analytics && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.weeklyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="uploadsColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#4B5563" fontSize={11} tickLine={false} />
                    <YAxis stroke="#4B5563" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#171B2E', borderColor: '#272D4D', color: '#fff', borderRadius: '12px' }} />
                    <Area type="monotone" dataKey="uploads" stroke="#7C3AED" strokeWidth={2} fillOpacity={1} fill="url(#uploadsColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Top Skills Tagged */}
          <div className="glass p-6 rounded-2xl border border-[#272D4D]/60">
            <h4 className="text-sm font-bold text-white mb-4">Top Tech Stack Matches</h4>
            <div className="h-64">
              {analytics && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.topSkills} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#4B5563" fontSize={11} tickLine={false} />
                    <YAxis stroke="#4B5563" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#171B2E', borderColor: '#272D4D', color: '#fff', borderRadius: '12px' }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {analytics.topSkills.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#7C3AED' : '#06B6D4'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar panels */}
        <div className="space-y-6">
          {/* AI Insights */}
          <div className="glass p-6 rounded-2xl border border-purple-500/30 bg-[#171B2E]/60 glow-purple relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 blur-2xl rounded-full" />
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-purple-400" /> TalentScan AI Insight
            </h4>
            <p className="text-gray-300 text-xs leading-relaxed">
              {insight}
            </p>
          </div>

          {/* Scheduled Interviews / Calendar */}
          <div className="glass p-6 rounded-2xl border border-[#272D4D]/60">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-cyan-400" /> Upcoming Interviews
            </h4>
            <div className="space-y-3">
              {interviews.length > 0 ? (
                interviews.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl border border-[#272D4D]/60 bg-[#0B0F19]/40 hover:bg-[#1F243E]/30 transition">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white truncate max-w-40">{item.title}</span>
                      <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded-full uppercase">Zoom</span>
                    </div>
                    <p className="text-[11px] text-gray-400">{item.candidate_name} • {item.job_title}</p>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mt-2">
                      <Clock className="w-3 h-3" />
                      {item.scheduled_date
                        ? `${item.scheduled_date}${item.scheduled_time ? ' at ' + item.scheduled_time : ''}`
                        : 'Date TBD'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-gray-500">
                  No interviews scheduled.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Candidates List */}
      <div className="glass rounded-2xl border border-[#272D4D]/60 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-[#272D4D]/60 flex items-center justify-between">
          <h4 className="text-sm font-bold text-white">Recent Candidate Screenings</h4>
          <button 
            onClick={() => navigate('/dashboard/screener')}
            className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition cursor-pointer"
          >
            View All Resumes <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#272D4D]/40 text-gray-400 text-xs font-bold uppercase tracking-wider bg-[#0E1220]/20">
                <th className="p-4 pl-6">Candidate</th>
                <th className="p-4">Applied Position</th>
                <th className="p-4">ATS Compatibility</th>
                <th className="p-4">Suitability Rating</th>
                <th className="p-4 text-right pr-6">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D4D]/25">
              {recentCands.length > 0 ? (
                recentCands.map((cand) => {
                  const app = cand.applications?.[0];
                  return (
                    <tr key={cand.id} className="hover:bg-[#171B2E]/30 transition duration-150">
                      <td className="p-4 pl-6">
                        <div className="font-semibold text-white">{cand.name}</div>
                        <div className="text-xs text-gray-500">{cand.email}</div>
                      </td>
                      <td className="p-4 text-gray-300">{app ? app.job_title : 'N/A'}</td>
                      <td className="p-4">
                        {app ? (
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              app.ats_score >= 85 ? 'text-green-400 bg-green-950/20' :
                              app.ats_score >= 70 ? 'text-yellow-400 bg-yellow-950/20' :
                              'text-red-400 bg-red-950/20'
                            }`}>{app.ats_score}%</span>
                          </div>
                        ) : 'N/A'}
                      </td>
                      <td className="p-4">
                        {app ? (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                            app.suitability_rating === 'Strong Hire' ? 'border-green-500/20 bg-green-950/20 text-green-400' :
                            app.suitability_rating === 'Hire' ? 'border-cyan-500/20 bg-cyan-950/20 text-cyan-400' :
                            app.suitability_rating === 'Neutral' ? 'border-yellow-500/20 bg-yellow-950/20 text-yellow-400' :
                            'border-red-500/20 bg-red-950/20 text-red-400'
                          }`}>{app.suitability_rating}</span>
                        ) : 'N/A'}
                      </td>
                      <td className="p-4 text-right pr-6">
                        <button 
                          onClick={() => navigate(`/dashboard/candidates/${cand.id}`)}
                          className="px-3 py-1.5 rounded-lg border border-[#272D4D] hover:bg-gray-800/30 text-xs font-bold text-gray-300 transition cursor-pointer"
                        >
                          Open Profile
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-xs text-gray-500">
                    No candidates screened yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 shadow-md">
        <h4 className="text-sm font-bold text-white mb-4">Workspace Recent Activity</h4>
        <div className="space-y-4">
          {recentLogs.length > 0 ? (
            recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between text-xs py-1 border-b border-[#272D4D]/15 last:border-0 pb-2">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-gray-300 font-medium">
                    {log.action} on <strong className="text-white">{log.target_type}</strong>: "{log.target_name}"
                  </span>
                </div>
                <span className="text-gray-500">
                  {new Date(log.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                  {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-xs text-gray-500">
              No recent workspace activity recorded.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
