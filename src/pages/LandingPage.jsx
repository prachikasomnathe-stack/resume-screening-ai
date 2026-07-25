import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, ArrowRight, Check, Plus, Minus, Zap, Shield, Users, 
  Cpu, Star, Search, Bell, Home, FileText, Settings, 
  TrendingUp, BarChart2, Play, CheckCircle, UploadCloud, Brain, UserCheck, 
  Globe, Code, Mail, Layout, FileSearch, Database, Clock, Calendar
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

export const LandingPage = () => {
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      // Offset for fixed navbar
      const y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const faqs = [
    {
      q: "What is ATS Score?",
      a: "An ATS (Applicant Tracking System) Score is a metric that evaluates how well a candidate's resume matches the specific requirements, skills, and keywords of a job description."
    },
    {
      q: "How does AI analyze resumes?",
      a: "Our AI uses advanced natural language processing to parse resume content, extract core skills, evaluate experience, and intelligently compare it against job requirements."
    },
    {
      q: "Is candidate data secure?",
      a: "Absolutely. We use industry-standard encryption and secure database storage. Data is processed securely and is strictly isolated per user."
    },
    {
      q: "Which resume formats are supported?",
      a: "We currently support standard PDF and text-based formats for seamless AI extraction and analysis."
    },
    {
      q: "Can recruiters compare multiple candidates?",
      a: "Yes! Our platform provides a side-by-side comparison feature, allowing recruiters to evaluate multiple candidates and their ATS scores simultaneously."
    }
  ];

  return (
    <div className="bg-[#09090B] text-gray-100 min-h-screen relative overflow-hidden font-sans selection:bg-purple-500/30">
      {/* Background gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-900/10 blur-[150px] pointer-events-none" />

      {/* Navbar (Fixed at top, glassmorphism) */}
      <nav className="fixed top-0 w-full z-50 bg-[#09090B]/70 backdrop-blur-md border-b border-white/5 transition-all h-16 flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5">
              <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-lg relative z-10 group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">TalentScan</span>
              <span className="text-purple-400 font-bold ml-0.5">AI</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
            <button onClick={() => scrollTo('features')} className="hover:text-white transition">Features</button>
            <button onClick={() => scrollTo('how-it-works')} className="hover:text-white transition">How it Works</button>
            <button onClick={() => scrollTo('tech-stack')} className="hover:text-white transition">Tech Stack</button>
            <button onClick={() => scrollTo('faq')} className="hover:text-white transition">FAQ</button>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="text-sm font-semibold text-gray-300 hover:text-white transition"
            >
              Sign In
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="px-4 py-2 rounded-lg bg-white text-black hover:bg-gray-200 text-sm font-semibold transition shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="relative pt-32 pb-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="flex-1 text-left z-10"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/10 text-xs font-semibold text-purple-300 mb-6 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
              <Zap className="w-3.5 h-3.5" /> Next-Gen AI Recruitment
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-white mb-6">
              AI-Powered <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">Resume Screening</span> <br/>
              Platform
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-gray-400 text-lg max-w-xl mb-10 leading-relaxed">
              Transform your hiring process with AI-powered resume parsing, ATS score analysis, candidate ranking, and intelligent recruitment insights—all powered by modern AI.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center gap-4">
              <button 
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white text-black hover:bg-gray-100 font-bold flex items-center justify-center gap-2 transition"
              >
                Get Started <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => scrollTo('dashboard-preview')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-semibold flex items-center justify-center gap-2 transition backdrop-blur-md"
              >
                <Play className="w-5 h-5" /> Watch Demo
              </button>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex-1 w-full relative z-10"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-blue-500/20 blur-3xl rounded-full" />
            
            {/* Real Dashboard Hero Preview with John Smith Data */}
            <div className="relative rounded-2xl border border-white/10 bg-[#0E1220]/90 backdrop-blur-xl shadow-2xl overflow-hidden aspect-[4/3] flex flex-col pointer-events-none">
               {/* Mini Mockup Header */}
               <div className="h-10 border-b border-white/10 flex items-center px-4 justify-between bg-[#09090B]/50">
                 <div className="flex gap-2">
                   <div className="w-3 h-3 rounded-full bg-red-500/80" />
                   <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                   <div className="w-3 h-3 rounded-full bg-green-500/80" />
                 </div>
                 <div className="text-[10px] text-gray-500 font-medium">Candidate Profile</div>
                 <div className="w-16"></div>
               </div>
               
               {/* Dashboard Content */}
               <div className="flex-1 p-5 flex flex-col gap-4 overflow-hidden">
                 
                 {/* Top section: John Smith */}
                 <div className="flex justify-between items-start">
                   <div className="flex items-center gap-3">
                     <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold shadow-lg">JS</div>
                     <div>
                       <h3 className="text-white font-bold text-lg">John Smith</h3>
                       <p className="text-gray-400 text-xs">Senior Full Stack Engineer</p>
                     </div>
                   </div>
                   <div className="flex flex-col items-end">
                     <div className="flex items-center gap-1 bg-green-500/10 px-2 py-1 rounded border border-green-500/20">
                       <TrendingUp className="w-3 h-3 text-green-400" />
                       <span className="text-green-400 text-xs font-bold">Top Match</span>
                     </div>
                   </div>
                 </div>

                 {/* ATS Score & Charts */}
                 <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-purple-500/5 blur-xl"></div>
                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-2 z-10">ATS Match Score</span>
                     <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 z-10">
                       91%
                     </div>
                     <div className="w-full h-1.5 bg-gray-800 rounded-full mt-3 z-10">
                       <motion.div initial={{ width: 0 }} animate={{ width: '91%' }} transition={{ duration: 1.5, delay: 0.5 }} className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full" />
                     </div>
                   </div>
                   
                   <div className="bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col justify-center gap-2">
                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider ml-1">AI Analysis</span>
                     <div className="space-y-2">
                       <div>
                         <div className="flex justify-between text-[10px] mb-1"><span className="text-gray-300">Experience</span><span className="text-blue-400">9/10</span></div>
                         <div className="w-full h-1 bg-gray-800 rounded-full"><motion.div initial={{ width: 0 }} animate={{ width: '90%' }} transition={{ duration: 1.5, delay: 0.6 }} className="h-full bg-blue-500 rounded-full" /></div>
                       </div>
                       <div>
                         <div className="flex justify-between text-[10px] mb-1"><span className="text-gray-300">Technical Skills</span><span className="text-purple-400">8.5/10</span></div>
                         <div className="w-full h-1 bg-gray-800 rounded-full"><motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 1.5, delay: 0.7 }} className="h-full bg-purple-500 rounded-full" /></div>
                       </div>
                       <div>
                         <div className="flex justify-between text-[10px] mb-1"><span className="text-gray-300">Education</span><span className="text-cyan-400">10/10</span></div>
                         <div className="w-full h-1 bg-gray-800 rounded-full"><motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.5, delay: 0.8 }} className="h-full bg-cyan-500 rounded-full" /></div>
                       </div>
                     </div>
                   </div>
                 </div>

                 {/* Skills Badges */}
                 <div className="bg-white/5 border border-white/5 rounded-xl p-3 flex-1 flex flex-col">
                   <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-2">Verified Skills</span>
                   <div className="flex flex-wrap gap-2">
                     {['React', 'Java', 'Spring Boot', 'SQL', 'Communication', 'AWS'].map((skill, i) => (
                       <span key={i} className="px-2.5 py-1 rounded bg-white/10 text-white text-xs border border-white/10">
                         {skill}
                       </span>
                     ))}
                   </div>
                 </div>
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Statistics */}
      <motion.section 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={staggerContainer}
        className="border-y border-white/5 bg-white/[0.02] py-16 relative z-10"
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: "95%", label: "ATS Accuracy", icon: CheckCircle, color: "text-green-400" },
            { value: "10,000+", label: "Resumes Processed", icon: FileText, color: "text-blue-400" },
            { value: "500+", label: "Candidates Screened", icon: Users, color: "text-purple-400" },
            { value: "60%", label: "Faster Hiring", icon: Clock, color: "text-orange-400" },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              variants={fadeInUp}
              className="flex flex-col items-center text-center group"
            >
              <div className={`w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all duration-300 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 max-w-7xl mx-auto relative z-10">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">Everything you need to hire better</h2>
          <p className="text-gray-400 text-lg">Powerful AI tools designed to streamline your recruitment pipeline and uncover the best talent instantly.</p>
        </motion.div>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {[
            { icon: FileSearch, title: "AI Resume Parsing", desc: "Instantly extract key information from any resume format with high precision." },
            { icon: BarChart2, title: "ATS Score Analysis", desc: "Calculate exact match percentages against your specific job descriptions." },
            { icon: Cpu, title: "Skill Extraction", desc: "Automatically identify and categorize technical, soft, and domain-specific skills." },
            { icon: TrendingUp, title: "Candidate Ranking", desc: "Intelligently rank applicants based on overall compatibility and experience depth." },
            { icon: Users, title: "Resume Management", desc: "Organize, search, and manage your entire talent pool in one secure database." },
            { icon: Layout, title: "Analytics Dashboard", desc: "Gain actionable insights with comprehensive visual reports on your hiring pipeline." },
          ].map((feature, i) => (
            <motion.div 
              key={i}
              variants={fadeInUp}
              className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-purple-500/30 hover:shadow-[0_10px_30px_rgba(168,85,247,0.1)] transition-all duration-300 hover:-translate-y-1 group backdrop-blur-sm relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 via-transparent to-transparent group-hover:from-purple-500/5 transition-colors duration-300" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all duration-300">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3 relative z-10">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed relative z-10">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Dashboard Preview Section */}
      <section id="dashboard-preview" className="py-24 px-6 relative overflow-hidden z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/10 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="text-center mb-16 relative z-10"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">Experience the Platform</h2>
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              {['Resume Analytics', 'Candidate Ranking', 'ATS Score', 'Skill Matching', 'AI Insights'].map((tag, i) => (
                <span key={i} className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-gray-300 backdrop-blur-md">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8 }}
            className="rounded-2xl border border-white/10 bg-[#0E1220]/80 p-2 relative max-w-5xl mx-auto overflow-hidden shadow-2xl backdrop-blur-xl group"
          >
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent group-hover:via-cyan-400/50 transition-colors duration-500" />
            
            {/* The Working Simulated UI dashboard reused here as the premium showcase */}
            <div className="rounded-xl w-full aspect-[16/9] flex bg-[#09090B] text-gray-300 text-xs overflow-hidden border border-white/5">
              {/* Sidebar */}
              <div className="w-16 border-r border-white/5 flex flex-col items-center py-4 gap-6 bg-[#0E1220]">
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5">
                    <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-lg relative z-10 group-hover:scale-105 transition-transform duration-300" />
                  </div>
                <div className="flex flex-col gap-4 mt-4 w-full px-3">
                  <div className="w-full aspect-square rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                    <Home className="w-5 h-5" />
                  </div>
                  <div className="w-full aspect-square rounded-xl hover:bg-white/5 text-gray-500 flex items-center justify-center transition">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="w-full aspect-square rounded-xl hover:bg-white/5 text-gray-500 flex items-center justify-center transition">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="w-full aspect-square rounded-xl hover:bg-white/5 text-gray-500 flex items-center justify-center transition">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="flex-1 flex flex-col h-full relative pointer-events-none">
                {/* Header */}
                <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-white/[0.02]">
                  <div><h3 className="text-white font-semibold text-sm">Dashboard Overview</h3></div>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Search className="w-4 h-4 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input type="text" placeholder="Search..." className="bg-white/5 border border-white/10 rounded-full pl-8 pr-4 py-1.5 text-xs text-gray-300 focus:outline-none w-48" readOnly />
                    </div>
                    <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-gray-400"><Bell className="w-4 h-4" /></div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">HR</div>
                  </div>
                </div>

                {/* Body */}
                <div className="flex-1 p-6 flex flex-col gap-6 relative bg-[#09090B]">
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { title: "Total Screened", value: "1,284", icon: FileText, color: "text-blue-400", bg: "bg-blue-400/10" },
                      { title: "Top Matches", value: "342", icon: Star, color: "text-purple-400", bg: "bg-purple-400/10" },
                      { title: "Avg. Match Score", value: "86%", icon: TrendingUp, color: "text-green-400", bg: "bg-green-400/10" },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between hover:bg-white/10 transition-colors">
                        <div>
                          <p className="text-gray-400 font-medium mb-1">{stat.title}</p>
                          <h4 className="text-white text-xl font-bold">{stat.value}</h4>
                        </div>
                        <div className={`w-10 h-10 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center`}>
                          <stat.icon className="w-5 h-5" />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-xl flex flex-col overflow-hidden">
                    <div className="px-5 py-3 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                      <h4 className="text-white font-semibold text-sm">Recent Applications</h4>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      {[
                        { name: "John Smith", role: "Senior Full Stack Eng.", score: 91, status: "Interview" },
                        { name: "Sarah Jenkins", role: "Frontend Developer", score: 85, status: "Review" },
                        { name: "Michael Chang", role: "Backend Developer", score: 88, status: "Shortlisted" },
                      ].map((candidate, i) => (
                        <div key={i} className="px-5 py-3 border-b border-white/5 flex items-center justify-between hover:bg-white/[0.04] transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white font-bold">{candidate.name.charAt(0)}</div>
                            <div>
                              <p className="text-white font-semibold">{candidate.name}</p>
                              <p className="text-gray-500">{candidate.role}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="flex flex-col items-end">
                              <span className="text-white font-bold">{candidate.score}%</span>
                              <div className="w-16 h-1.5 bg-gray-800 rounded-full mt-1 overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  whileInView={{ width: `${candidate.score}%` }}
                                  viewport={{ once: true }}
                                  transition={{ delay: 0.2 + (i * 0.1), duration: 0.8 }}
                                  className={`h-full ${candidate.score >= 90 ? 'bg-green-500' : 'bg-purple-500'} rounded-full`} 
                                />
                              </div>
                            </div>
                            <div className="w-24 text-right">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                candidate.status === 'Interview' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 
                                candidate.status === 'Review' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 
                                'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                              }`}>{candidate.status}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6 max-w-5xl mx-auto relative z-10">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeInUp}
          className="text-center mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">How It Works</h2>
          <p className="text-gray-400 text-lg">Four simple steps to transform your recruitment process.</p>
        </motion.div>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-4 gap-8 relative"
        >
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500/0 via-purple-500/20 to-purple-500/0 -translate-y-1/2 z-0" />
          {[
            { step: "Step 1", title: "Upload Resume", icon: UploadCloud },
            { step: "Step 2", title: "AI Resume Analysis", icon: Brain },
            { step: "Step 3", title: "ATS Score & Extraction", icon: BarChart2 },
            { step: "Step 4", title: "View Candidate Insights", icon: UserCheck },
          ].map((item, i) => (
            <motion.div 
              key={i}
              variants={fadeInUp}
              className="relative z-10 flex flex-col items-center text-center group"
            >
              <span className="text-purple-400 text-sm font-bold uppercase tracking-wider mb-4 group-hover:text-cyan-400 transition-colors">{item.step}</span>
              <div className="w-16 h-16 rounded-2xl bg-[#12121A] border border-white/10 shadow-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-purple-500/50 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.2)] transition-all duration-300">
                <item.icon className="w-8 h-8 text-white group-hover:text-purple-300 transition-colors" />
              </div>
              <h4 className="text-white font-semibold text-lg">{item.title}</h4>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Why Choose This Platform */}
      <section className="py-24 px-6 max-w-7xl mx-auto border-y border-white/5 bg-white/[0.01] relative z-10">
        <div className="flex flex-col md:flex-row items-center gap-16">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="flex-1"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Why Choose This Platform</h2>
            <p className="text-gray-400 text-lg mb-10">Built with precision to save time, reduce bias, and identify top talent rapidly.</p>
            <div className="grid sm:grid-cols-2 gap-6">
              {[
                "Fast Resume Screening",
                "AI-Powered Analysis",
                "Accurate ATS Scoring",
                "Intelligent Candidate Ranking",
                "Secure Authentication",
                "Real-Time Analytics"
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Check className="w-4 h-4 text-green-400" />
                  </div>
                  <span className="text-gray-300 font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="flex-1 w-full max-w-md mx-auto"
          >
             <div className="aspect-square rounded-full border border-purple-500/20 bg-gradient-to-tr from-purple-500/10 to-blue-500/10 flex items-center justify-center relative shadow-[0_0_100px_rgba(168,85,247,0.1)] hover:shadow-[0_0_120px_rgba(168,85,247,0.2)] transition-shadow duration-700">
                <Shield className="w-32 h-32 text-purple-400/50" />
                <div className="absolute inset-0 rounded-full border border-white/5 scale-110" />
                <div className="absolute inset-0 rounded-full border border-white/5 scale-125" />
             </div>
          </motion.div>
        </div>
      </section>

      {/* Tech Stack */}
      <section id="tech-stack" className="py-24 px-6 max-w-5xl mx-auto text-center relative z-10">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeInUp}
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Powered by Modern Technology</h2>
          <p className="text-gray-400 text-lg mb-16 max-w-2xl mx-auto">Built on a robust, scalable, and secure architecture utilizing the best tools in the industry.</p>
        </motion.div>
        
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="flex flex-wrap justify-center gap-6"
        >
          {[
            { name: "React.js", icon: Code },
            { name: "Vite", icon: Zap },
            { name: "JavaScript", icon: Code },
            { name: "Supabase (BaaS)", icon: Database },
            { name: "PostgreSQL", icon: Database },
            { name: "Groq AI API", icon: Brain },
            { name: "Chart.js", icon: BarChart2 },
          ].map((tech, i) => (
            <motion.div 
              key={i}
              variants={fadeInUp}
              whileHover={{ scale: 1.05 }}
              className="px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-purple-500/30 hover:bg-white/[0.05] hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] transition-all duration-300 flex items-center gap-3 backdrop-blur-sm cursor-default"
            >
              <tech.icon className="w-5 h-5 text-purple-400" />
              <span className="text-white font-semibold">{tech.name}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 px-6 max-w-3xl mx-auto border-t border-white/5 relative z-10">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold text-white mb-4">Frequently Asked Questions</h2>
        </motion.div>
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="space-y-4"
        >
          {faqs.map((faq, index) => (
            <motion.div key={index} variants={fadeInUp} className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden hover:border-white/20 transition-colors duration-300">
              <button 
                onClick={() => toggleFaq(index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left font-medium text-white hover:bg-white/[0.04] transition-colors"
              >
                <span>{faq.q}</span>
                {activeFaq === index ? <Minus className="w-5 h-5 text-purple-400 flex-shrink-0" /> : <Plus className="w-5 h-5 text-gray-400 flex-shrink-0" />}
              </button>
              <AnimatePresence>
                {activeFaq === index && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-6 pt-0 text-gray-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Call to Action */}
      <section className="py-32 px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-white/10 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-xl" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Transform Your Hiring Process?</h2>
            <p className="text-gray-300 text-lg mb-10 max-w-2xl mx-auto">Join modern recruitment teams using AI to find the best talent faster and smarter.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-black hover:bg-gray-100 font-bold flex items-center justify-center gap-2 transition"
              >
                Start Screening <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-white/20 bg-transparent hover:bg-white/5 text-white font-bold flex items-center justify-center gap-2 transition"
              >
                <Mail className="w-5 h-5" /> Contact Us
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#09090B] py-16 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5">
                <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-lg relative z-10 group-hover:scale-105 transition-transform duration-300" />
              </div>
              <span className="font-extrabold text-lg text-white">TalentScan AI</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-6">
              Modern AI SaaS platform for intelligent resume screening and candidate evaluation.
            </p>
            <div className="flex items-center text-gray-400 mt-2">
               <a href="mailto:prachikasomnathe4@gmail.com" className="hover:text-white transition font-medium">prachikasomnathe4@gmail.com</a>
            </div>
          </div>

          <div>
            <h6 className="text-white font-semibold text-sm mb-6">Quick Links</h6>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition">Home</button></li>
              <li><button onClick={() => navigate('/login')} className="hover:text-white transition">Sign In</button></li>
              <li><button onClick={() => navigate('/register')} className="hover:text-white transition">Get Started</button></li>
            </ul>
          </div>

          <div>
            <h6 className="text-white font-semibold text-sm mb-6">Features</h6>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><button onClick={() => scrollTo('features')} className="hover:text-white transition">AI Parsing</button></li>
              <li><button onClick={() => scrollTo('features')} className="hover:text-white transition">ATS Scoring</button></li>
              <li><button onClick={() => scrollTo('features')} className="hover:text-white transition">Analytics</button></li>
            </ul>
          </div>

          <div>
            <h6 className="text-white font-semibold text-sm mb-6">Legal</h6>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© 2026 TalentScan AI. Developed by Prachika Somnathe.</p>
        </div>
      </footer>
    </div>
  );
};
