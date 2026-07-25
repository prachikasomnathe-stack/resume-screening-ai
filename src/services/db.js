import { supabase, isSupabaseConnected } from '../lib/supabaseClient';

export { isSupabaseConnected };

const checkConnection = () => {
  if (!isSupabaseConnected() || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
  }
};

/**
 * Splits a datetime-local string ("YYYY-MM-DDTHH:mm") into
 * separate date ("YYYY-MM-DD") and time ("HH:mm") parts for DB.
 */
const splitDatetime = (dtLocal) => {
  if (!dtLocal) return { scheduled_date: null, scheduled_time: null };
  const [datePart, timePart] = dtLocal.split('T');
  return { scheduled_date: datePart || null, scheduled_time: timePart || null };
};

// --- JOBS ---

export const getJobs = async () => {
  checkConnection();
  const { data, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false });
  if (error) throw error;

  const { data: apps, error: appsError } = await supabase.from('applications').select('job_id');
  if (appsError) throw appsError;

  return data.map(job => ({
    ...job,
    applicants_count: apps ? apps.filter(a => a.job_id === job.id).length : 0
  }));
};

export const getJobById = async (id) => {
  checkConnection();
  const { data, error } = await supabase.from('jobs').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const addJob = async (jobData) => {
  checkConnection();
  const newJob = {
    id: `job-${Date.now()}`,
    ...jobData,
    created_at: new Date().toISOString()
  };
  const { data, error } = await supabase.from('jobs').insert([newJob]).select().single();
  if (error) throw error;
  await addActivityLog('Job Created', 'Job', newJob.title);
  return data;
};

export const updateJob = async (id, jobData) => {
  checkConnection();
  const { data, error } = await supabase.from('jobs').update(jobData).eq('id', id).select().single();
  if (error) throw error;
  await addActivityLog('Job Updated', 'Job', jobData.title || id);
  return data;
};

export const deleteJob = async (id) => {
  checkConnection();
  const { error } = await supabase.from('jobs').delete().eq('id', id);
  if (error) throw error;
  await addActivityLog('Job Deleted', 'Job', id);
  return true;
};

// --- CANDIDATES ---

export const getCandidates = async () => {
  checkConnection();
  const { data, error } = await supabase.from('candidates').select('*');
  if (error) throw error;
  return data;
};

export const getCandidatesWithApplications = async () => {
  checkConnection();
  console.log("Executing query: supabase.from('candidates').select('*')");
  const { data, error } = await supabase.from('candidates').select('*');
  if (error) {
    console.error("Supabase GET candidates Error:", JSON.stringify(error, null, 2));
    throw error;
  }

  const { data: apps, error: appsError } = await supabase.from('applications').select('*');
  if (appsError) throw appsError;

  const { data: jobs, error: jobsError } = await supabase.from('jobs').select('id, title');
  if (jobsError) throw jobsError;

  const { data: resumes, error: resumesError } = await supabase.from('resumes').select('*');
  if (resumesError) throw resumesError;

  return data.map(cand => {
    const cApps = apps ? apps.filter(a => a.candidate_id === cand.id) : [];
    const candResume = resumes ? resumes.find(r => r.candidate_id === cand.id) : null;
    return {
      ...cand,
      resume_parsed: candResume,
      applications: cApps.map(a => ({
        ...a,
        job_title: jobs ? jobs.find(j => j.id === a.job_id)?.title : 'Unknown Job'
      }))
    };
  });
};

export const getCandidateDetails = async (candId) => {
  checkConnection();
  const { data: cand, error: candError } = await supabase.from('candidates').select('*').eq('id', candId).single();
  if (candError) throw candError;

  const { data: resume, error: resumeError } = await supabase.from('resumes').select('*').eq('candidate_id', candId).maybeSingle();
  if (resumeError) throw resumeError;

  const { data: apps, error: appsError } = await supabase.from('applications').select('*').eq('candidate_id', candId);
  if (appsError) throw appsError;

  return {
    ...cand,
    resume_parsed: resume || null,
    applications: apps || []
  };
};

// --- RESUME UPLOAD (Supabase Storage) ---

export const uploadResumeFile = async (file) => {
  checkConnection();
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;

  const { error } = await supabase.storage.from('resumes').upload(fileName, file);
  if (error) {
    console.error('Storage upload error:', error);
    throw error;
  }

  const { data: publicUrlData } = supabase.storage.from('resumes').getPublicUrl(fileName);
  return publicUrlData.publicUrl;
};

// --- CANDIDATE + APPLICATION + RESUME (Combined Insert) ---

export const addCandidateAndApplication = async (candData, appData, resumeData) => {
  checkConnection();
  console.log("--- START: addCandidateAndApplication ---");
  console.log("candData passed:", candData);
  console.log("appData passed:", appData);
  console.log("resumeData passed:", resumeData);

  const candId = candData.id || `cand-${Date.now()}`;
  const appId = `app-${Date.now()}`;
  const resId = `res-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const newCand = {
    id: candId,
    name: candData.name,
    email: candData.email,
    phone: candData.phone || 'Not provided',
    education: candData.education || 'Not provided',
    experience_years: Math.round(Number(candData.experience_years)) || 0,
    summary: candData.summary || '',
    resume_url: candData.resume_url || '',
    created_at: new Date().toISOString()
  };

  const newApp = {
    id: appId,
    candidate_id: candId,
    job_id: appData.job_id,
    ats_score: Math.round(Number(appData.ats_score)) || 70,
    suitability_rating: appData.suitability_rating || 'Neutral',
    experience_match: appData.experience_match || 'Moderate',
    education_match: appData.education_match || 'Matched',
    skill_match: Math.round(Number(appData.skill_match)) || 70,
    status: 'New',
    created_at: new Date().toISOString()
  };

  const newResume = {
    id: resId,
    candidate_id: candId,
    parsed_text: resumeData.parsed_text || '',
    education_json: resumeData.education_json || [],
    experience_json: resumeData.experience_json || [],
    projects_json: resumeData.projects_json || [],
    certificates_json: resumeData.certificates_json || [],
    languages_json: resumeData.languages_json || [],
    summary: candData.summary || '',
    skills_json: resumeData.skills_json || { matched: [], missing: [], extra: [], strengths: resumeData.strengths || [], weaknesses: resumeData.weaknesses || [], interview_questions: resumeData.interview_questions || [] },
    created_at: new Date().toISOString()
  };

  try {
    console.log("Insert Payload - Candidate:", newCand);
    const { error: cErr } = await supabase.from('candidates').insert([newCand]);
    if (cErr) {
      console.error("Supabase Error - Candidate insert failed:");
      console.error(JSON.stringify(cErr, null, 2));
      throw cErr;
    }
    console.log("Candidate inserted successfully.");

    console.log("Insert Payload - Application:", newApp);
    const { error: aErr } = await supabase.from('applications').insert([newApp]);
    if (aErr) {
      console.error("Supabase Error - Application insert failed:");
      console.error(JSON.stringify(aErr, null, 2));
      throw aErr;
    }
    console.log("Application inserted successfully.");

    console.log("Insert Payload - Resume:", newResume);
    const { error: rErr } = await supabase.from('resumes').insert([newResume]);
    if (rErr) {
      console.error("Supabase Error - Resume insert failed:");
      console.error(JSON.stringify(rErr, null, 2));
      throw rErr;
    }
    console.log("Resume inserted successfully.");

    await addActivityLog('Resume Processed', 'Candidate', newCand.name);
    await addNotification('New Candidate Screening', `${newCand.name} was successfully screened.`, 'success');
    console.log("Saved Candidate fully. Returning:", newCand);
    console.log("--- END: addCandidateAndApplication ---");
    return newCand;
  } catch (error) {
    console.error("--- ERROR in addCandidateAndApplication ---");
    console.error(error);
    throw error;
  }
};

// --- APPLICATION STATUS ---

export const updateApplicationStatus = async (appId, status) => {
  checkConnection();
  const { data, error } = await supabase.from('applications').update({ status }).eq('id', appId).select().single();
  if (error) throw error;

  if (status === 'Shortlisted') {
    const { data: appData } = await supabase.from('applications').select('candidate_id').eq('id', appId).single();
    if (appData) {
      const { data: cand } = await supabase.from('candidates').select('name').eq('id', appData.candidate_id).single();
      await addNotification('Candidate Shortlisted', `${cand ? cand.name : 'A candidate'} was shortlisted.`, 'success');
    }
  }

  await addActivityLog('Status Updated', 'Application', `ID ${appId} -> ${status}`);
  return data;
};

export const deleteCandidate = async (candId) => {
  checkConnection();
  const { error } = await supabase.from('candidates').delete().eq('id', candId);
  if (error) throw error;
  await addActivityLog('Candidate Deleted', 'Candidate', candId);
  return true;
};

// --- INTERVIEWS ---

export const getInterviews = async () => {
  checkConnection();
  const { data, error } = await supabase.from('interviews').select('*');
  if (error) throw error;

  const { data: apps } = await supabase.from('applications').select('id, candidate_id, job_id');
  const { data: cands } = await supabase.from('candidates').select('id, name');
  const { data: jobs } = await supabase.from('jobs').select('id, title');

  return (data || []).map(item => {
    const app = apps?.find(a => a.id === item.application_id);
    const cand = app && cands?.find(c => c.id === app.candidate_id);
    const job = app && jobs?.find(j => j.id === app.job_id);
    return {
      ...item,
      candidate_name: cand ? cand.name : 'Unknown Candidate',
      job_title: job ? job.title : 'Unknown Position'
    };
  });
};

export const scheduleInterview = async (interviewData) => {
  checkConnection();
  // interviewData may contain `scheduled_at` (datetime-local string from UI)
  // or separate `scheduled_date` / `scheduled_time` fields.
  // The DB columns are `scheduled_date` (DATE) and `scheduled_time` (TEXT).
  const { scheduled_at, date, time, duration, link, ...rest } = interviewData;

  let scheduled_date = interviewData.scheduled_date || date || null;
  let scheduled_time = interviewData.scheduled_time || time || null;

  // If a combined datetime-local string was passed, split it
  if (scheduled_at && !scheduled_date) {
    const parts = splitDatetime(scheduled_at);
    scheduled_date = parts.scheduled_date;
    scheduled_time = parts.scheduled_time;
  }

  const newInt = {
    id: `int-${Date.now()}`,
    ...rest,
    scheduled_date,
    scheduled_time,
    meeting_link: link || null,
    notes: rest.notes || (duration ? `Duration: ${duration} min` : null),
    created_at: new Date().toISOString()
  };

  const { data, error } = await supabase.from('interviews').insert([newInt]).select().single();
  if (error) throw error;
  await addNotification('Interview Scheduled', 'A new interview meeting was set.', 'info');
  await addActivityLog('Interview Scheduled', 'Interview', newInt.title);
  return data;
};

// --- NOTIFICATIONS ---

export const getNotifications = async () => {
  checkConnection();
  const { data, error } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const addNotification = async (title, message, type = 'info') => {
  checkConnection();
  const newNotif = {
    id: `notif-${Date.now()}`,
    title,
    message,
    type,
    read: false,
    created_at: new Date().toISOString()
  };
  const { data, error } = await supabase.from('notifications').insert([newNotif]).select().single();
  if (error) throw error;
  return data;
};

export const markNotificationRead = async (id) => {
  checkConnection();
  const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id);
  if (error) throw error;
  return true;
};

export const clearNotifications = async () => {
  checkConnection();
  const { error } = await supabase.from('notifications').delete().eq('read', true);
  if (error) throw error;
  return true;
};

// --- ACTIVITY LOGS ---

export const getActivityLogs = async () => {
  checkConnection();
  const { data, error } = await supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(20);
  if (error) throw error;
  return data;
};

export const addActivityLog = async (action, target_type, target_name) => {
  checkConnection();
  const log = {
    id: `log-${Date.now()}`,
    action,
    target_type,
    target_name,
    created_at: new Date().toISOString()
  };
  const { error } = await supabase.from('activity_logs').insert([log]);
  if (error) throw error;
  return log;
};

// --- ANALYTICS (Compiled from live DB) ---

export const getAnalytics = async () => {
  checkConnection();
  const { data: jobs, error: jErr } = await supabase.from('jobs').select('*');
  if (jErr) throw jErr;

  const { data: applications, error: aErr } = await supabase.from('applications').select('*');
  if (aErr) throw aErr;

  const { data: candidates, error: cErr } = await supabase.from('candidates').select('*');
  if (cErr) throw cErr;

  const { data: resumes, error: rErr } = await supabase.from('resumes').select('candidate_id, skills_json');
  if (rErr) throw rErr;

  const totalScreened = candidates.length;
  const activeJobs = jobs.filter(j => j.status === 'Active').length;
  const avgATS = applications.length > 0
    ? Math.round(applications.reduce((acc, curr) => acc + (curr.ats_score || 0), 0) / applications.length)
    : 0;

  const strongHires = applications.filter(a => a.suitability_rating === 'Strong Hire').length;
  const hired = applications.filter(a => a.suitability_rating === 'Hire').length;
  const conversionRate = applications.length > 0
    ? Math.round(((strongHires + hired) / applications.length) * 100)
    : 0;

  const funnelData = [
    { name: 'Parsed Resumes', count: totalScreened },
    { name: 'Shortlisted', count: applications.filter(a => a.status === 'Shortlisted').length },
    { name: 'Interviewing', count: applications.filter(a => a.status === 'Interview').length },
    { name: 'Hired Offer', count: applications.filter(a => a.status === 'Hired').length }
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyTrends = daysOfWeek.map(day => ({ name: day, uploads: 0, rejected: 0, hired: 0 }));
  applications.forEach(app => {
    const dayName = daysOfWeek[new Date(app.created_at).getDay()];
    const bucket = weeklyTrends.find(w => w.name === dayName);
    if (bucket) {
      bucket.uploads += 1;
      if (app.status === 'Rejected') bucket.rejected += 1;
      if (app.status === 'Hired') bucket.hired += 1;
    }
  });

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyTrends = monthNames.map(m => ({ name: m, resumes: 0 }));
  candidates.forEach(cand => {
    const bucket = monthlyTrends[new Date(cand.created_at).getMonth()];
    if (bucket) bucket.resumes += 1;
  });
  const cur = new Date().getMonth();
  const last6 = [];
  for (let i = 5; i >= 0; i--) last6.push(monthlyTrends[(cur - i + 12) % 12]);

  const skillsCount = {};
  resumes.forEach(res => {
    (res.skills_json?.matched || []).forEach(s => { skillsCount[s] = (skillsCount[s] || 0) + 1; });
  });
  const topSkills = Object.entries(skillsCount).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);

  return { metrics: { totalScreened, activeJobs, avgATS, conversionRate }, funnelData, weeklyTrends, monthlyTrends: last6, topSkills };
};
