import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  SlidersHorizontal, 
  Trash2, 
  Edit3, 
  Archive, 
  FileCheck,
  CheckCircle,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const JobManagement = () => {
  const { jobs, createJob, updateJob, deleteJob, addToast } = useApp();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  
  // Form fields
  const [formFields, setFormFields] = useState({
    title: '',
    department: 'Engineering',
    location: 'Remote',
    employment_type: 'Full-time',
    salary: '',
    status: 'Active',
    description: '',
    skills_required: ''
  });

  const handleOpenCreate = () => {
    setEditingJob(null);
    setFormFields({
      title: '',
      department: 'Engineering',
      location: 'Remote',
      employment_type: 'Full-time',
      salary: '',
      status: 'Active',
      description: '',
      skills_required: ''
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setFormFields({
      title: job.title,
      department: job.department,
      location: job.location || '',
      employment_type: job.experience_required || 'Full-time',
      salary: job.salary_bracket || '',
      status: job.status,
      description: job.description || '',
      skills_required: job.skills_required ? job.skills_required.join(', ') : ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formFields.title || !formFields.description) {
      addToast('Please enter a job title and description.', 'warning');
      return;
    }

    const skills = formFields.skills_required
      ? formFields.skills_required.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const payload = {
      title: formFields.title,
      department: formFields.department,
      location: formFields.location,
      salary_bracket: formFields.salary || 'Competitive',
      status: formFields.status,
      description: formFields.description,
      skills_required: skills,
      experience_required: formFields.employment_type || null
    };

    if (editingJob) {
      await updateJob(editingJob.id, payload);
    } else {
      await createJob(payload);
    }
    setModalOpen(false);
  };

  const handleToggleArchive = async (job) => {
    const nextStatus = job.status === 'Archived' ? 'Active' : 'Archived';
    await updateJob(job.id, { status: nextStatus });
  };

  // Filter computation
  const filteredJobs = jobs.filter(job => {
    const jobTitle = job.title || '';
    const jobDesc = job.description || '';
    const matchesSearch = jobTitle.toLowerCase().includes(search.toLowerCase()) || 
                          jobDesc.toLowerCase().includes(search.toLowerCase());
    const matchesDept = !deptFilter || job.department === deptFilter;
    const matchesStatus = !statusFilter || job.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const departments = [...new Set(jobs.map(j => j.department))];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search & Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0E1220]/45 p-4 rounded-2xl border border-[#272D4D]/45 shadow-md">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
            placeholder="Search openings..."
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Department filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-gray-300 focus:outline-none cursor-pointer"
          >
            <option value="">All Departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-gray-300 focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>

          <button
            onClick={handleOpenCreate}
            className="ml-auto sm:ml-0 px-4 py-2.5 rounded-xl bg-gradient-brand text-xs font-bold text-white shadow-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Position
          </button>
        </div>
      </div>

      {/* Grid of jobs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => {
            const isArchived = job.status === 'Archived';
            const isDraft = job.status === 'Draft';
            return (
              <div 
                key={job.id} 
                className={`glass p-6 rounded-2xl border transition duration-300 flex flex-col justify-between shadow-md relative ${
                  isArchived ? 'opacity-60 border-gray-800' : 'border-[#272D4D]/60 hover:border-purple-500/40 hover:bg-[#1F243E]/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded-md">
                      {job.department}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isArchived ? 'bg-gray-800 text-gray-400' :
                      isDraft ? 'bg-yellow-950/20 text-yellow-400' :
                      'bg-green-950/20 text-green-400'
                    }`}>
                      {job.status}
                    </span>
                  </div>

                  <h3 className="text-md font-bold text-white mb-2">{job.title}</h3>
                  <p className="text-gray-400 text-xs line-clamp-3 leading-relaxed mb-4">
                    {job.description}
                  </p>

                  {/* Skills badges */}
                  {job.skills_required && job.skills_required.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {job.skills_required.map(s => (
                        <span key={s} className="px-2 py-0.5 rounded bg-[#0E1220] border border-[#272D4D]/40 text-[10px] text-gray-400">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Job Footer stats & Actions */}
                <div className="border-t border-[#272D4D]/30 pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-4 text-[10px] text-gray-500 font-medium">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-600" /> {job.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-600" /> {job.experience_required || 'Full-time'}
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-gray-600" /> {job.salary_bracket || 'Competitive'}
                    </div>
                    <div className="flex items-center gap-1" title="Screened Applicants">
                      <Users className="w-3.5 h-3.5 text-purple-500/70" /> {job.applicants_count || 0} applicants
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleOpenEdit(job)}
                      className="p-2 rounded-lg border border-[#272D4D] text-gray-500 hover:text-white hover:bg-gray-800/30 transition cursor-pointer"
                      title="Edit Job"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleToggleArchive(job)}
                      className={`p-2 rounded-lg border border-[#272D4D] transition cursor-pointer ${
                        isArchived ? 'text-green-500 hover:bg-green-950/20' : 'text-gray-500 hover:text-yellow-400 hover:bg-yellow-950/20'
                      }`}
                      title={isArchived ? 'Activate Job' : 'Archive Job'}
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => deleteJob(job.id)}
                      className="p-2 rounded-lg border border-[#272D4D] text-gray-500 hover:text-red-400 hover:bg-red-950/20 transition cursor-pointer"
                      title="Delete Job"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-2 text-center py-20 border border-dashed border-[#272D4D] rounded-2xl text-gray-500">
            No matching openings found. Click "Add Position" to register one.
          </div>
        )}
      </div>

      {/* CRUD Overlay Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-xl glass rounded-2xl border border-purple-500/20 bg-[#171B2E] p-6 shadow-2xl animate-slide-up relative">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-gray-800 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-md font-bold text-white mb-6">
              {editingJob ? 'Modify Job Opening' : 'Register New Job Opening'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Job Title</label>
                  <input 
                    type="text"
                    value={formFields.title}
                    onChange={(e) => setFormFields({ ...formFields, title: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
                    placeholder="Senior React Developer"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Department</label>
                  <input 
                    type="text"
                    value={formFields.department}
                    onChange={(e) => setFormFields({ ...formFields, department: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Location</label>
                  <input 
                    type="text"
                    value={formFields.location}
                    onChange={(e) => setFormFields({ ...formFields, location: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Employment Type</label>
                  <select 
                    value={formFields.employment_type}
                    onChange={(e) => setFormFields({ ...formFields, employment_type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500 cursor-pointer"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Salary Bracket</label>
                  <input 
                    type="text"
                    value={formFields.salary}
                    onChange={(e) => setFormFields({ ...formFields, salary: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
                    placeholder="$100k - $120k"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Target Stack (Comma Separated)</label>
                <input 
                  type="text"
                  value={formFields.skills_required}
                  onChange={(e) => setFormFields({ ...formFields, skills_required: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
                  placeholder="React, TypeScript, Redux Toolkit"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea 
                  value={formFields.description}
                  onChange={(e) => setFormFields({ ...formFields, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
                  placeholder="Explain candidate roles & responsibilities..."
                  required
                />
              </div>

              {editingJob && (
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Status</label>
                  <select 
                    value={formFields.status}
                    onChange={(e) => setFormFields({ ...formFields, status: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-800 text-xs font-bold text-gray-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-brand text-xs font-bold text-white shadow-lg cursor-pointer"
                >
                  Save Openings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
