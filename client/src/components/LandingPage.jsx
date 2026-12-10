import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  FileText, Music, Video, Sparkles, ArrowRight, Play, CheckCircle2,
  Zap, Shield, Search, Clock, Layers, ChevronRight,
  Check, Volume2, ExternalLink, Menu, X
} from 'lucide-react';
import Auth from './Auth';
import MarkdownMessage from './MarkdownMessage';

const DEMO_ITEMS = [
  {
    id: 'financial',
    title: 'Financial Q3',
    query: 'What caused the 14% margin compression in Q3, and what did the CFO say?',
    sources: [
      { name: 'Q3_Report.pdf', type: 'pdf', ref: 'Page 18' },
      { name: 'Earnings_Call.mp3', type: 'audio', ref: '04:12' }
    ],
    answer: `Based on **Q3_Report.pdf** and **Earnings_Call.mp3**:

1. **Supply Chain**: Freight costs rose **14.2%** due to expedited air deliveries (Page 18).
2. **CFO at [04:12]**: *"One-time expedited surcharges during EMEA migration — normalizes next quarter."*
3. Gross margin is projected to rebound above **68%** in Q4.`,
    ts: { seconds: 252, label: '04:12', media: 'Earnings_Call.mp3' }
  },
  {
    id: 'keynote',
    title: 'Product Roadmap',
    query: 'When is the self-hosted enterprise tier announced?',
    sources: [
      { name: 'Keynote.mp4', type: 'video', ref: '12:45' },
      { name: 'Enterprise_Spec.pdf', type: 'pdf', ref: 'Page 4' }
    ],
    answer: `Self-hosted enterprise tier announced at [12:45] in **Keynote.mp4**:

- **Live Demo**: On-premise Docker & Kubernetes deployment scripts.
- **Enterprise Spec**: Cross-referenced with **Enterprise_Spec.pdf** (Page 4) — custom SSO, air-gapped indexing, SOC2 compliance.`,
    ts: { seconds: 765, label: '12:45', media: 'Keynote.mp4' }
  },
  {
    id: 'legal',
    title: 'Legal vs Verbal',
    query: 'Does the verbal negotiation match the written indemnity clause?',
    sources: [
      { name: 'Agreement.pdf', type: 'pdf', ref: 'Clause 9.2' },
      { name: 'Negotiation.mp3', type: 'audio', ref: '19:30' }
    ],
    answer: `**Contradiction Detected**:

- **Agreement.pdf** (Clause 9.2): Liability capped at **2× annual contract value**.
- **Negotiation.mp3** at [19:30]: *"We require mutual uncapped indemnification for proprietary patent claims."*

Align the executed addendum with the verbal concession before signing.`,
    ts: { seconds: 1170, label: '19:30', media: 'Negotiation.mp3' }
  }
];

const FEATURES = [
  { icon: Zap, color: 'blue', title: 'Groq LPU Speed', desc: 'Answers in 300–500ms. No lag, no wait.' },
  { icon: Clock, color: 'indigo', title: 'Clickable Timestamps', desc: 'Every AI citation links to an exact second in your media.' },
  { icon: Layers, color: 'violet', title: 'Cross-Doc Analysis', desc: 'Detects contradictions between PDFs and recorded meetings.' },
  { icon: Volume2, color: 'amber', title: 'Whisper Transcription', desc: 'Word-level STT for MP3, WAV, M4A, and MP4 with timestamps.' },
  { icon: Search, color: 'emerald', title: 'Semantic Search', desc: 'Vector embeddings find answers without exact keyword matches.' },
  { icon: Shield, color: 'sky', title: 'Isolated & Secure', desc: 'Your files are never shared or used to train any model.' }
];

const COMPARISON_ROWS = [
  ['Media Support', 'PDF and TXT only', 'PDF, MP3, WAV, MP4'],
  ['Response Speed', '8–15 seconds', '< 500ms with Groq LPU'],
  ['Audio Timestamps', 'Not available', 'Clickable seek to exact second'],
  ['Cross-Modal Synthesis', 'Siloed per document', 'Correlates PDFs with recordings'],
  ['History', 'Lost on tab refresh', 'Persistent Q&A audit trail']
];

const ICON_COLORS = {
  blue: { bg: 'rgba(37,99,235,0.15)', text: 'text-blue-400', border: 'border-blue-500/30' },
  indigo: { bg: 'rgba(99,102,241,0.15)', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  violet: { bg: 'rgba(139,92,246,0.15)', text: 'text-violet-400', border: 'border-violet-500/30' },
  amber: { bg: 'rgba(245,158,11,0.15)', text: 'text-amber-400', border: 'border-amber-500/30' },
  emerald: { bg: 'rgba(16,185,129,0.15)', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  sky: { bg: 'rgba(14,165,233,0.15)', text: 'text-sky-400', border: 'border-sky-500/30' }
};

export default function LandingPage({ onLoginSuccess, onTryDemo }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authIsLogin, setAuthIsLogin] = useState(true);
  const [demoIdx, setDemoIdx] = useState(0);
  const [seeked, setSeeked] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const openAuth = (isLogin = true) => {
    setAuthIsLogin(isLogin);
    setAuthOpen(true);
    setMobileMenu(false);
  };

  const demo = DEMO_ITEMS[demoIdx];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setAuthOpen(false);
        setMobileMenu(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen text-[#f0f4ff]" style={{ background: '#080c14', fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[55%] h-[55%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.11) 0%, transparent 70%)', filter: 'blur(90px)' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.09) 0%, transparent 70%)', filter: 'blur(80px)' }} />
      </div>

      <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/10" style={{ background: 'rgba(8,12,20,0.92)' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-xs border border-blue-500/40" style={{ background: 'linear-gradient(135deg, #1d4ed8, #4f46e5)', boxShadow: '0 0 14px rgba(37,99,235,0.35)' }}>
              DM
            </div>
            <span className="text-base font-black tracking-tight">Docu<span className="text-blue-500">Mind</span></span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#a5b4d4]">
            {[['#demo', 'Demo'], ['#features', 'Features'], ['#how', 'How It Works'], ['#compare', 'Compare']].map(([href, label]) => (
              <a key={href} href={href} className="hover:text-[#f0f4ff] transition-colors">{label}</a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {onTryDemo && (
              <button
                type="button"
                onClick={onTryDemo}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-blue-300 hover:text-white border border-blue-500/35 cursor-pointer transition-all hover:bg-blue-600/20"
              >
                <Play size={11} className="fill-current" /> Try Demo Workspace
              </button>
            )}
            <button type="button" onClick={() => openAuth(true)} className="px-3.5 py-2 text-[13px] font-semibold text-[#c8d8f0] hover:text-[#f0f4ff] transition-colors cursor-pointer">
              Sign In
            </button>
            <button type="button" onClick={() => openAuth(false)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer border border-blue-500/40 transition-all hover:scale-[1.02] active:scale-95" style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', boxShadow: '0 0 18px rgba(37,99,235,0.3)' }}>
              Get Started <ArrowRight size={12} />
            </button>
          </div>

          <button type="button" onClick={() => setMobileMenu(v => !v)} className="md:hidden p-2 rounded-xl text-[#c8d8f0] hover:text-white transition-colors cursor-pointer border border-white/10" style={{ background: 'rgba(15,22,36,0.9)' }} aria-label="Toggle menu">
            {mobileMenu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {
          mobileMenu && (
            <div className="md:hidden border-t border-white/10 px-5 py-5 space-y-3 animate-fade-up" style={{ background: 'rgba(8,12,20,0.98)' }}>
              {[['#demo', 'Demo'], ['#features', 'Features'], ['#how', 'How It Works'], ['#compare', 'Compare']].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMobileMenu(false)} className="block text-sm font-semibold text-[#d2ddf5] hover:text-white transition-colors py-1.5">{label}</a>
              ))}
              <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
                {onTryDemo && (
                  <button type="button" onClick={() => { setMobileMenu(false); onTryDemo(); }} className="w-full py-2.5 rounded-xl text-xs font-bold text-blue-200 border border-blue-500/40 cursor-pointer flex items-center justify-center gap-1.5" style={{ background: 'rgba(37,99,235,0.18)' }}>
                    <Play size={11} className="fill-current" /> Try Demo Workspace
                  </button>
                )}
                <button type="button" onClick={() => openAuth(true)} className="w-full py-2.5 rounded-xl text-xs font-bold text-[#f0f4ff] border border-blue-900/50 cursor-pointer" style={{ background: 'rgba(15,22,36,0.95)' }}>Sign In</button>
                <button type="button" onClick={() => openAuth(false)} className="w-full py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer" style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}>Get Started</button>
              </div>
            </div>
          )
        }
      </header >

      <section className="relative z-10 pt-14 sm:pt-20 pb-16 max-w-7xl mx-auto px-5 sm:px-8 text-center">
        <div className="animate-fade-up inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-blue-300 border border-blue-500/30 mb-6" style={{ background: 'rgba(37,99,235,0.1)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
          PDF · Audio · Video — Unified AI
          <span className="text-blue-500">|</span>
          <Zap size={11} className="fill-blue-400 text-blue-400" /> Groq LPU
        </div>

        <h1 className="animate-fade-up animate-fade-up-delay-1 text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-black tracking-tight leading-[1.1] max-w-4xl mx-auto">
          Ask anything about<br />
          <span style={{ background: 'linear-gradient(135deg, #60a5fa, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            any media.
          </span>
        </h1>

        <p className="animate-fade-up animate-fade-up-delay-2 mt-5 text-sm sm:text-base text-[#a5b4d4] max-w-xl mx-auto leading-relaxed">
          DocuMind indexes PDFs, transcribes audio & video, and returns answers with <span className="text-[#f0f4ff] font-semibold">exact clickable timestamps</span> — in milliseconds.
        </p>

        <div className="animate-fade-up animate-fade-up-delay-3 mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          {onTryDemo && (
            <button
              type="button"
              onClick={onTryDemo}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white cursor-pointer border border-blue-400/50 transition-all hover:scale-[1.02] active:scale-95"
              style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', boxShadow: '0 0 28px rgba(37,99,235,0.35)' }}
            >
              <Play size={14} className="fill-current" /> Try Demo Workspace
            </button>
          )}
          <button
            type="button"
            onClick={() => openAuth(false)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-[#f0f4ff] cursor-pointer border border-white/15 hover:border-white/30 transition-all"
            style={{ background: 'rgba(15,22,36,0.85)' }}
          >
            Start Free Account <ArrowRight size={15} />
          </button>
        </div>

        <div className="animate-fade-up animate-fade-up-delay-4 mt-10 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
          {[
            { stat: '< 500ms', label: 'Groq LPU Speed' },
            { stat: '3-in-1', label: 'PDF · Audio · Video' },
            { stat: 'Whisper', label: 'Word-Level STT' },
            { stat: 'JWT', label: 'Secure Auth' }
          ].map(({ stat, label }) => (
            <div key={stat} className="flex flex-col items-center gap-1 p-3.5 rounded-2xl border border-white/10 hover:border-blue-600/50 transition-all" style={{ background: 'rgba(15,22,36,0.85)' }}>
              <span className="text-lg font-black text-blue-400">{stat}</span>
              <span className="text-[11px] uppercase tracking-wider text-[#b8c6e3] font-semibold text-center">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="demo" className="relative z-10 py-20 border-y border-white/10" style={{ background: 'rgba(15,22,36,0.5)' }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-blue-400 border border-blue-500/25 mb-4" style={{ background: 'rgba(37,99,235,0.08)' }}>
              Live Sandbox
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Cross-Referencing in Action</h2>
            <p className="text-[#a5b4d4] text-sm mt-3 max-w-xl mx-auto">Select a scenario to see DocuMind answer across PDFs and media — with live jumpable timestamps.</p>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Groq LPU · 0.32s
          </span>
        </div>

        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {DEMO_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => { setDemoIdx(idx); setSeeked(null); }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer border ${demoIdx === idx
                ? 'text-white border-blue-500/50'
                : 'text-[#a5b4d4] border-white/10 hover:text-[#f0f4ff] hover:border-white/20'
                }`}
              style={demoIdx === idx ? { background: 'linear-gradient(135deg, #1e40af, #3730a3)', boxShadow: '0 0 18px rgba(37,99,235,0.35)' } : { background: 'rgba(15,22,36,0.8)' }}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="max-w-4xl mx-auto rounded-3xl overflow-hidden border-shining-dark-blue-neon" style={{ background: '#060a12' }}>
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/10" style={{ background: 'rgba(5,8,16,0.9)' }}>
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-xs font-mono text-[#a5b4d4]">documind · sandbox</span>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Groq LPU · 0.32s
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl border border-white/10" style={{ background: 'rgba(15,22,36,0.7)' }}>
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-400">Sources:</span>
              {demo.sources.map((src, i) => (
                <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium text-[#f0f4ff] border border-blue-600/30" style={{ background: 'rgba(5,8,16,0.9)' }}>
                  {src.type === 'pdf' && <FileText size={11} className="text-rose-400" />}
                  {src.type === 'audio' && <Music size={11} className="text-amber-400" />}
                  {src.type === 'video' && <Video size={11} className="text-blue-400" />}
                  <span>{src.name}</span>
                  <span className="text-[#9aa8c7] text-[10px]">({src.ref})</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex justify-end">
                <div className="rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-lg text-sm font-medium text-white border border-blue-400/30" style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}>
                  {demo.query}
                </div>
              </div>

              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm p-4 max-w-2xl text-sm leading-relaxed border border-blue-600/30 space-y-2.5" style={{ background: 'rgba(15,22,36,0.95)' }}>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                    <Sparkles size={11} /> DocuMind
                  </div>
                  <MarkdownMessage
                    text={demo.answer}
                    onTimestampClick={() => setSeeked({ ...demo.ts, t: Date.now() })}
                  />
                  <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#9aa8c7]">Jump to:</span>
                    <button
                      type="button"
                      onClick={() => setSeeked({ ...demo.ts, t: Date.now() })}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-blue-200 hover:text-white border border-blue-400/50 transition-all cursor-pointer"
                      style={{ background: 'rgba(37,99,235,0.2)' }}
                    >
                      <Play size={9} className="fill-blue-300 text-blue-300" />
                      [{demo.ts.label}] in {demo.ts.media}
                    </button>
                  </div>
                </div>
              </div>

              {seeked && (
                <div className="flex items-center gap-3 p-3 rounded-2xl border border-blue-400/40 animate-fade-up" style={{ background: 'rgba(13,26,64,0.6)' }}>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center border border-blue-400/40 shrink-0" style={{ background: 'rgba(37,99,235,0.2)' }}>
                    <Volume2 size={14} className="text-blue-300 animate-pulse" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      Seeked to [{seeked.label}] <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    </div>
                    <div className="text-[11px] font-mono text-blue-400 mt-0.5">{seeked.media} · {seeked.seconds}s</div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-[#a5b4d4]">Want to test the full interactive workspace right now?</span>
              <div className="flex items-center gap-2">
                {onTryDemo && (
                  <button type="button" onClick={onTryDemo} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white border border-blue-500/40 cursor-pointer transition-all hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}>
                    Launch Demo Workspace <ChevronRight size={12} />
                  </button>
                )}
                <button type="button" onClick={() => openAuth(false)} className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#c8d8f0] hover:text-white border border-white/15 cursor-pointer transition-all">
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="relative z-10 py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-blue-400 border border-blue-500/25 mb-4" style={{ background: 'rgba(37,99,235,0.08)' }}>
            Capabilities
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Everything you need to interrogate media</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat, i) => {
            const FeatIcon = feat.icon;
            const c = ICON_COLORS[feat.color];
            return (
              <div
                key={feat.title}
                className={`p-6 rounded-2xl border border-white/10 hover:border-blue-700/50 transition-all hover:-translate-y-1 animate-fade-up animate-fade-up-delay-${i + 1}`}
                style={{ background: 'rgba(15,22,36,0.75)' }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${c.text} ${c.border}`} style={{ background: c.bg }}>
                  <FeatIcon size={18} />
                </div>
                <h3 className="text-sm font-bold text-[#f0f4ff] mb-1.5">{feat.title}</h3>
                <p className="text-[#a5b4d4] text-xs leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section >

      <section id="how" className="relative z-10 py-20 border-y border-white/10" style={{ background: 'rgba(15,22,36,0.4)' }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-blue-400 border border-blue-500/25 mb-4" style={{ background: 'rgba(37,99,235,0.08)' }}>
              3-Step Pipeline
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">From raw media to answers in seconds</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { num: '01', title: 'Upload', desc: 'Drag & drop PDFs, MP3s, or MP4s into your workspace. Up to 100MB per file.', icon: <><FileText size={12} className="text-blue-400" /><Music size={12} className="text-amber-400" /><Video size={12} className="text-indigo-400" /></>, grad: '#1d4ed8, #3730a3' },
              { num: '02', title: 'Index', desc: 'Whisper transcribes speech with word-level timestamps. Documents are chunked and embedded.', icon: <><CheckCircle2 size={12} className="text-emerald-400" /><span className="text-emerald-400 font-semibold">Zero manual tagging</span></>, grad: '#3730a3, #6d28d9' },
              { num: '03', title: 'Ask', desc: 'Ask anything. Get answers with exact page refs and clickable timestamps.', icon: <><Play size={11} className="fill-blue-400 text-blue-400" /><span>Click timestamps to seek</span></>, grad: '#6d28d9, #1d4ed8' }
            ].map(({ num, title, desc, icon, grad }, i) => (
              <div key={num} className={`p-6 rounded-2xl border border-white/10 flex flex-col justify-between animate-fade-up animate-fade-up-delay-${i + 1}`} style={{ background: 'rgba(15,22,36,0.85)' }}>
                <div>
                  <div className="w-10 h-10 rounded-xl text-white font-black text-xs flex items-center justify-center mb-5 border border-blue-400/20" style={{ background: `linear-gradient(135deg, ${grad})` }}>
                    {num}
                  </div>
                  <h3 className="text-base font-bold text-[#f0f4ff] mb-2">{title}</h3>
                  <p className="text-[#a5b4d4] text-xs leading-relaxed">{desc}</p>
                </div>
                <div className="mt-5 pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-[#a5b4d4]">
                  {icon}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="compare" className="relative z-10 py-20 max-w-4xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-indigo-400 border border-indigo-500/25 mb-4" style={{ background: 'rgba(99,102,241,0.08)' }}>
            Why DocuMind?
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">DocuMind vs. Traditional Document Chatbots</h2>
        </div>

        {/* Mobile stacked comparison cards (< sm) */}
        <div className="sm:hidden space-y-3">
          {COMPARISON_ROWS.map(([feat, them, us]) => (
            <div key={feat} className="rounded-2xl border-shining-dark-blue-strong overflow-hidden" style={{ background: 'rgba(15,22,36,0.9)' }}>
              <div className="px-4 py-2.5 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#f0f4ff]" style={{ background: 'rgba(22,31,51,0.75)' }}>
                {feat}
              </div>
              <div className="grid grid-cols-2 divide-x divide-white/10 text-xs">
                <div className="p-3.5 space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8899bb] block">Traditional RAG</span>
                  <p className="text-[#a5b4d4] leading-relaxed">{them}</p>
                </div>
                <div className="p-3.5 space-y-1" style={{ background: 'rgba(13,26,64,0.35)' }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 block">DocuMind</span>
                  <div className="flex items-start gap-1.5 font-semibold text-[#f0f4ff] leading-relaxed">
                    <Check size={13} className="text-blue-500 shrink-0 mt-0.5" />
                    <span>{us}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet & Desktop 3-column table (>= sm) */}
        <div className="hidden sm:block rounded-2xl border-shining-dark-blue-strong overflow-x-auto" style={{ background: 'rgba(15,22,36,0.9)' }}>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-[#a5b4d4]" style={{ background: 'rgba(22,31,51,0.7)' }}>
                <th className="p-4 md:p-5 w-[26%]">Capability</th>
                <th className="p-4 md:p-5 w-[32%] text-[#9aa8c7]">Traditional RAG</th>
                <th className="p-4 md:p-5 w-[42%] font-bold text-blue-400 border-l border-white/10" style={{ background: 'rgba(13,26,64,0.4)' }}>DocuMind</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-medium">
              {COMPARISON_ROWS.map(([feat, them, us]) => (
                <tr key={feat} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 md:p-5 font-semibold text-[#f0f4ff]">{feat}</td>
                  <td className="p-4 md:p-5 text-[#a5b4d4]">{them}</td>
                  <td className="p-4 md:p-5 font-semibold text-[#f0f4ff] border-l border-white/10" style={{ background: 'rgba(13,26,64,0.25)' }}>
                    <div className="flex items-center gap-2">
                      <Check size={13} className="text-blue-500 shrink-0" />
                      <span>{us}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="relative z-10 py-16 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="relative rounded-2xl p-10 sm:p-14 text-center overflow-hidden border border-blue-500/25" style={{ background: 'linear-gradient(135deg, #0a1128, #0d1a40, #080c14)' }}>
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 right-0 w-72 h-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }} />
            <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)', filter: 'blur(50px)' }} />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Ready to try it?</h2>
            <p className="text-[#a5b4d4] text-sm mt-3 mb-7">Launch the pre-loaded Demo Workspace in 1 click, or create an account to upload your own files.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {onTryDemo && (
                <button type="button" onClick={onTryDemo} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-black text-[#080c14] cursor-pointer border border-white/20 transition-all hover:scale-[1.03] active:scale-95" style={{ background: '#f0f4ff' }}>
                  <Play size={14} className="fill-current" /> Try Demo Workspace
                </button>
              )}
              <button type="button" onClick={() => openAuth(false)} className="w-full sm:w-auto px-6 py-3 rounded-2xl text-sm font-semibold text-[#f0f4ff] border border-white/15 cursor-pointer hover:border-white/30 transition-all" style={{ background: 'rgba(15,22,36,0.75)' }}>
                Create Free Account
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-7 text-[#a5b4d4] text-xs" style={{ background: 'rgba(8,12,20,0.95)' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg flex items-center justify-center font-black text-white text-[9px] border border-blue-500/30" style={{ background: 'linear-gradient(135deg, #1d4ed8, #4f46e5)' }}>DM</div>
            <span className="font-semibold text-[#f0f4ff]">DocuMind</span>
            <span className="text-[#9aa8c7]">— Multimodal AI</span>
          </div>
          <div className="flex items-center gap-5 font-medium">
            <button type="button" onClick={() => openAuth(true)} className="hover:text-[#f0f4ff] transition-colors cursor-pointer">Sign In</button>
            <button type="button" onClick={() => openAuth(false)} className="hover:text-[#f0f4ff] transition-colors cursor-pointer">Register</button>
            <a href="https://github.com/DEVESH1709/DocuMind" target="_blank" rel="noreferrer" className="hover:text-[#f0f4ff] transition-colors flex items-center gap-1">
              GitHub <ExternalLink size={10} />
            </a>
          </div>
        </div>
      </footer>

      {
        authOpen &&
        createPortal(
          <div
            onClick={() => setAuthOpen(false)}
            className="fixed inset-0 z-[99990] flex items-center justify-center p-4 cursor-pointer animate-fade-up"
            style={{ background: 'rgba(5,8,16,0.82)', backdropFilter: 'blur(12px)' }}
          >
            <div className="relative w-full max-w-md cursor-default" onClick={(e) => e.stopPropagation()}>
              <Auth
                initialIsLogin={authIsLogin}
                onLoginSuccess={(token) => { setAuthOpen(false); onLoginSuccess(token); }}
                onClose={() => setAuthOpen(false)}
              />
            </div>
          </div>,
          document.body
        )
      }
    </div >
  );
}
