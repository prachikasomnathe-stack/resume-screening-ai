import React from 'react';
import { 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Printer, 
  BarChart2, 
  CheckCircle,
  Sparkles,
  Award
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Reports = () => {
  const { candidates, jobs, interviews, addToast } = useApp();

  const handleExportCandidatesCSV = () => {
    if (candidates.length === 0) {
      addToast('No candidate data available to export.', 'warning');
      return;
    }

    const headers = ['Candidate ID', 'Name', 'Email', 'Phone', 'Experience Years', 'Education', 'Job Applied', 'ATS Match Score', 'Suitability Rating', 'Date Registered'];
    
    const rows = candidates.map(c => {
      const app = c.applications?.[0];
      return [
        c.id,
        `"${c.name.replace(/"/g, '""')}"`,
        c.email,
        c.phone,
        c.experience_years,
        `"${c.education.replace(/"/g, '""')}"`,
        `"${(app ? app.job_title : 'N/A').replace(/"/g, '""')}"`,
        app ? `${app.ats_score}%` : 'N/A',
        app ? app.suitability_rating : 'N/A',
        new Date(c.created_at).toLocaleDateString()
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `talentscan_candidates_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Candidate database exported as CSV.', 'success');
  };

  const handleExportCandidatesExcel = () => {
    if (candidates.length === 0) {
      addToast('No candidate data available to export.', 'warning');
      return;
    }

    let excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Candidates</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>
      <body>
        <table border="1">
          <tr style="background-color: #7C3AED; color: white; font-weight: bold;">
            <td>Candidate ID</td>
            <td>Name</td>
            <td>Email</td>
            <td>Phone</td>
            <td>Experience Years</td>
            <td>Education</td>
            <td>Job Applied</td>
            <td>ATS Score</td>
            <td>Suitability</td>
            <td>Date Registered</td>
          </tr>
    `;

    candidates.forEach(c => {
      const app = c.applications?.[0];
      excelTemplate += `
        <tr>
          <td>${c.id}</td>
          <td>${c.name}</td>
          <td>${c.email}</td>
          <td>${c.phone}</td>
          <td>${c.experience_years}</td>
          <td>${c.education}</td>
          <td>${app ? app.job_title : 'N/A'}</td>
          <td>${app ? app.ats_score : 'N/A'}%</td>
          <td>${app ? app.suitability_rating : 'N/A'}</td>
          <td>${new Date(c.created_at).toLocaleDateString()}</td>
        </tr>
      `;
    });

    excelTemplate += "</table></body></html>";

    const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "talentscan_candidates_" + Date.now() + ".xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Candidate database exported as Excel spreadsheet.', 'success');
  };

  const handleExportJobsCSV = () => {
    if (jobs.length === 0) {
      addToast('No job openings to export.', 'warning');
      return;
    }

    const headers = ['Job ID', 'Title', 'Department', 'Location', 'Salary Bracket', 'Status', 'Applicants Count', 'Date Created'];
    const rows = jobs.map(j => [
      j.id,
      `"${(j.title || '').replace(/"/g, '""')}"`,
      `"${(j.department || '').replace(/"/g, '""')}"`,
      `"${(j.location || '').replace(/"/g, '""')}"`,
      `"${(j.salary_bracket || 'N/A').replace(/"/g, '""')}"`,
      j.status,
      j.applicants_count || 0,
      new Date(j.created_at).toLocaleDateString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `talentscan_job_openings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Job openings exported as CSV.', 'success');
  };

  const handlePrintReports = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in print:p-0">
      {/* Overview stats panel */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md print:hidden">
        <div>
          <h2 className="text-md font-bold text-white mb-1 flex items-center gap-1.5">
            <BarChart2 className="w-5 h-5 text-purple-400" /> Export workspace Data Sheets
          </h2>
          <p className="text-gray-400 text-xs mt-1">
            Generate and download formatted data sheets of candidate parses and registered job openings.
          </p>
        </div>
        <button 
          onClick={handlePrintReports}
          className="px-4 py-2.5 rounded-xl border border-[#272D4D] hover:bg-gray-800/30 text-xs font-bold text-gray-300 flex items-center gap-1.5 transition cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print Workspace Summary
        </button>
      </div>

      {/* Grid boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
        {/* Box 1: Candidates database */}
        <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 flex flex-col justify-between hover:border-purple-500/20 transition shadow-md">
          <div>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-6">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-white text-md font-bold mb-2">Candidates database</h3>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">
              Includes candidate IDs, contact details, parsed highest education, experience years count, and AI match scores.
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleExportCandidatesCSV}
              className="flex-1 py-2.5 rounded-xl bg-purple-900/40 border border-purple-500/20 hover:bg-purple-800/40 text-xs font-bold text-purple-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button 
              onClick={handleExportCandidatesExcel}
              className="flex-1 py-2.5 rounded-xl bg-gradient-brand hover:opacity-95 text-xs font-bold text-white shadow-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Excel Spreadsheet
            </button>
          </div>
        </div>

        {/* Box 2: Open job listings */}
        <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 flex flex-col justify-between hover:border-cyan-500/20 transition shadow-md">
          <div>
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-6">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-white text-md font-bold mb-2">Job Openings Report</h3>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">
              Includes job descriptions, departments, salaries, employment types, locations, and applicant counts.
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleExportJobsCSV}
              className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV Sheet
            </button>
          </div>
        </div>
      </div>

      {/* Printable Sheet View (Hidden normally, Visible in printing) */}
      <div className="hidden print:block p-6 bg-white text-black space-y-8">
        <div className="border-b border-gray-300 pb-6 text-center">
          <h2 className="text-2xl font-bold uppercase tracking-wider text-purple-700">TalentScan AI</h2>
          <p className="text-xs text-gray-500 mt-1">Workspace Executive Summary Report</p>
          <span className="text-[10px] text-gray-400 block mt-2">Compiled on: {new Date().toLocaleDateString()}</span>
        </div>

        <div>
          <h3 className="text-sm font-bold text-gray-800 border-b border-gray-300 pb-1 mb-3 uppercase tracking-wider">Active Job Listings</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-300 bg-gray-100 text-gray-700">
                <th className="p-2">Title</th>
                <th className="p-2">Department</th>
                <th className="p-2">Location</th>
                <th className="p-2">Applicants</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j.id} className="border-b border-gray-200">
                  <td className="p-2 font-semibold">{j.title}</td>
                  <td className="p-2">{j.department}</td>
                  <td className="p-2">{j.location}</td>
                  <td className="p-2">{j.applicants_count || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="text-sm font-bold text-gray-800 border-b border-gray-300 pb-1 mb-3 uppercase tracking-wider">Screened Candidates</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-300 bg-gray-100 text-gray-700">
                <th className="p-2">Name</th>
                <th className="p-2">Applied Position</th>
                <th className="p-2">ATS Score</th>
                <th className="p-2">Suitability</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map(c => (
                <tr key={c.id} className="border-b border-gray-200">
                  <td className="p-2 font-semibold">{c.name}</td>
                  <td className="p-2">{c.applications?.[0]?.job_title || 'N/A'}</td>
                  <td className="p-2">{c.applications?.[0]?.ats_score}%</td>
                  <td className="p-2">{c.applications?.[0]?.suitability_rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
