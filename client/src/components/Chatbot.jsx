import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Bot, User, RotateCcw, Copy, Check, Sparkles, PanelLeftOpen, PanelLeftClose } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import MarkdownMessage from './MarkdownMessage';
import { getDemoAnswer } from '../utils/demoData';
import { API_BASE_URL } from '../config';

const PROMPTS = [
    'Summarize the key points in 3 bullets',
    'Find contradictions or differences across files',
    'List all action items and decisions',
    'What are the main topics covered?'
];

function Chatbot({
    token,
    isDemoMode = false,
    messages,
    setMessages,
    onTimestampClick,
    onCitationClick,
    files = [],
    onOpenSidebar,
    desktopSidebarOpen,
    onToggleDesktopSidebar
}) {
    const [question, setQuestion] = useState('');
    const [loading, setLoading] = useState(false);
    const [copiedIdx, setCopiedIdx] = useState(null);
    const [showResetModal, setShowResetModal] = useState(false);
    const endRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const saveHistoryEntry = (qText, answerText) => {
        try {
            const hist = JSON.parse(localStorage.getItem('documind_chat_history') || '[]');
            localStorage.setItem(
                'documind_chat_history',
                JSON.stringify(
                    [
                        {
                            id: Date.now(),
                            question: qText,
                            answer: answerText,
                            timestamp: Date.now(),
                            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                            date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                        },
                        ...hist
                    ].slice(0, 50)
                )
            );
        } catch {
            // ignore storage errors
        }
    };

    const handleAsk = async (q) => {
        const text = (q ?? question).trim();
        if (!text || loading) return;

        setMessages(prev => [...prev, { type: 'user', text }]);
        setQuestion('');
        setLoading(true);

        if (isDemoMode) {
            setTimeout(() => {
                const answer = getDemoAnswer(text);
                setMessages(prev => [...prev, { type: 'bot', text: answer }]);
                saveHistoryEntry(text, answer);
                setLoading(false);
            }, 350);
            return;
        }

        try {
            const res = await axios.post(
                `${API_BASE_URL}/chat/`,
                { question: text },
                { headers: { Authorization: token } }
            );
            const answer = res.data.answer;
            setMessages(prev => [...prev, { type: 'bot', text: answer }]);
            saveHistoryEntry(text, answer);
        } catch {
            setMessages(prev => [
                ...prev,
                { type: 'bot', text: 'An error occurred connecting to the AI service. Please try again.' }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = (text, idx) => {
        navigator.clipboard.writeText(text);
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 2000);
    };

    return (
        <div className="flex flex-col h-full min-h-0 rounded-2xl sm:rounded-3xl border-shining-dark-blue-strong overflow-hidden relative" style={{ background: '#0f1624' }}>
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, rgba(37,99,235,0.04) 0%, transparent 60%)' }} />

            <div className="px-3.5 sm:px-4 py-2.5 flex items-center justify-between relative z-10 border-b border-white/5 shrink-0" style={{ background: 'rgba(8,12,20,0.5)' }}>
                <div className="flex items-center gap-2 min-w-0">
                    {!desktopSidebarOpen && onToggleDesktopSidebar && (
                        <button
                            type="button"
                            onClick={onToggleDesktopSidebar}
                            className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-lg border border-blue-500/35 text-blue-300 hover:text-white transition-all cursor-pointer text-xs font-semibold shrink-0"
                            style={{ background: 'rgba(37,99,235,0.12)' }}
                            title="Open Knowledge Base"
                        >
                            <PanelLeftOpen size={14} />
                            <span className="hidden xl:inline">Files ({files.length})</span>
                        </button>
                    )}
                    {onOpenSidebar && (
                        <button
                            type="button"
                            onClick={onOpenSidebar}
                            className="lg:hidden p-1.5 rounded-lg border border-blue-500/30 text-blue-300 hover:text-white transition-all cursor-pointer shrink-0"
                            style={{ background: 'rgba(37,99,235,0.1)' }}
                            aria-label="Open Knowledge Base"
                        >
                            <PanelLeftOpen size={14} />
                        </button>
                    )}

                    <div className="p-1.5 rounded-lg border border-blue-500/25 shrink-0" style={{ background: 'rgba(37,99,235,0.12)' }}>
                        <Bot size={15} className="text-blue-400" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#f0f4ff] tracking-tight truncate">AI Analyst</h3>
                        <p className="text-[10px] text-blue-400/80 flex items-center gap-1 font-semibold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                            {isDemoMode ? 'Demo Live' : 'Live'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    {desktopSidebarOpen && onToggleDesktopSidebar && (
                        <button
                            type="button"
                            onClick={onToggleDesktopSidebar}
                            className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-lg border border-white/8 text-[#8899bb] hover:text-[#f0f4ff] transition-all cursor-pointer text-xs shrink-0"
                            style={{ background: 'rgba(22,31,51,0.5)' }}
                            title="Collapse sidebar"
                        >
                            <PanelLeftClose size={12} />
                        </button>
                    )}
                    {files.length > 1 && (
                        <div className="px-2 py-0.5 rounded-full border border-blue-500/25 hidden sm:block" style={{ background: 'rgba(37,99,235,0.12)' }}>
                            <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider">Multi-Doc</span>
                        </div>
                    )}
                    {messages.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowResetModal(true)}
                            className="p-1.5 rounded-lg border border-white/8 text-[#8899bb] hover:text-[#f0f4ff] hover:bg-white/5 cursor-pointer transition-all"
                            style={{ background: 'rgba(22,31,51,0.5)' }}
                            title="New chat"
                        >
                            <RotateCcw size={13} />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 relative z-10">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-6">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center border border-blue-500/20" style={{ background: 'rgba(37,99,235,0.08)' }}>
                            <Bot size={24} className="text-blue-400" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-[#f0f4ff]">
                                {files.length > 1 ? 'Cross-Document Mode Ready' : 'How can I help?'}
                            </p>
                            <p className="text-xs text-[#9aa8c7] max-w-[260px] leading-relaxed">
                                {files.length > 1
                                    ? `${files.length} files indexed. Ask me to compare, verify, or summarize.`
                                    : 'Upload a PDF, audio, or video — then ask questions.'}
                            </p>
                        </div>
                        <div className="w-full max-w-xs space-y-1.5 pt-1">
                            <p className="text-[10px] font-bold text-[#9aa8c7] uppercase tracking-widest flex items-center justify-center gap-1">
                                <Sparkles size={10} className="text-blue-500" /> Try asking
                            </p>
                            {PROMPTS.slice(0, files.length > 1 ? 4 : 3).map((p, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleAsk(p)}
                                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border border-white/8 text-[#9aa8c7] hover:text-[#f0f4ff] hover:border-blue-700/40"
                                    style={{ background: 'rgba(22,31,51,0.5)' }}
                                >
                                    "{p}"
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-2.5 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                        <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                msg.type === 'user'
                                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 border border-blue-400/30'
                                    : 'border border-white/8'
                            }`}
                            style={msg.type === 'bot' ? { background: '#161f33' } : {}}
                        >
                            {msg.type === 'user' ? <User size={11} className="text-white" /> : <Bot size={11} className="text-blue-400" />}
                        </div>

                        <div
                            className={`relative max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                                msg.type === 'user'
                                    ? 'rounded-tr-sm text-xs sm:text-[13px] text-white border border-blue-500/40'
                                    : 'rounded-tl-sm border-shining-dark-blue text-xs sm:text-[13px]'
                            }`}
                            style={msg.type === 'user' ? { background: 'linear-gradient(135deg, #2563eb, #4f46e5)' } : { background: 'rgba(22,31,51,0.75)' }}
                        >
                            {msg.type === 'user' ? (
                                <span className="leading-relaxed">{msg.text}</span>
                            ) : (
                                <>
                                    <MarkdownMessage
                                        text={msg.text}
                                        onTimestampClick={onTimestampClick}
                                        onCitationClick={onCitationClick}
                                    />
                                    <div className="flex items-center justify-end gap-1.5 mt-2 pt-2 border-t border-white/5">
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(msg.text, idx)}
                                            className="flex items-center gap-1 text-[11px] font-medium text-[#8899bb] hover:text-[#f0f4ff] transition-colors cursor-pointer py-0.5 px-2 rounded-lg hover:bg-white/5"
                                        >
                                            {copiedIdx === idx ? (
                                                <><Check size={10} className="text-emerald-400" /><span className="text-emerald-400">Copied</span></>
                                            ) : (
                                                <><Copy size={10} /><span>Copy</span></>
                                            )}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="flex gap-2.5 animate-in fade-in duration-300">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border border-white/8" style={{ background: '#161f33' }}>
                            <Bot size={11} className="text-blue-400" />
                        </div>
                        <div className="rounded-2xl rounded-tl-sm px-3.5 py-2.5 border-shining-dark-blue flex items-center gap-2" style={{ background: 'rgba(22,31,51,0.75)' }}>
                            <div className="flex space-x-1.5">
                                {[0, 1, 2].map(i => (
                                    <div key={i} className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: `${-0.3 + i * 0.15}s` }} />
                                ))}
                            </div>
                            <span className="text-[11px] text-[#9aa8c7]">Analyzing knowledge base...</span>
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            <div className="px-3.5 sm:px-4 py-3 border-t border-white/5 relative z-10 shrink-0" style={{ background: 'rgba(8,12,20,0.7)', backdropFilter: 'blur(12px)' }}>
                <div className="relative flex items-center gap-2 rounded-xl px-1 border border-white/10 focus-within:border-blue-500/50 transition-all" style={{ background: '#060a12' }}>
                    <input
                        type="text"
                        className="flex-1 bg-transparent border-none focus:outline-none text-xs sm:text-sm text-[#f0f4ff] px-3 placeholder:text-[#8899bb]/50 h-9"
                        placeholder={files.length > 0 ? 'Ask anything about your files...' : 'Upload files to start asking questions...'}
                        value={question}
                        disabled={loading}
                        onChange={e => setQuestion(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAsk();
                            }
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => handleAsk()}
                        disabled={loading || !question.trim()}
                        className="w-7 h-7 text-white rounded-lg disabled:opacity-25 transition-all flex items-center justify-center border border-blue-500/40 cursor-pointer active:scale-95 shrink-0 mr-0.5"
                        style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
                        aria-label="Send message"
                    >
                        <Send size={12} />
                    </button>
                </div>
            </div>

            <ConfirmModal
                isOpen={showResetModal}
                onClose={() => setShowResetModal(false)}
                onConfirm={() => {
                    setMessages([]);
                    setQuestion('');
                }}
                title="Start a New Chat?"
                message="This clears the current conversation view. Past queries remain in History."
                confirmText="New Chat"
                cancelText="Cancel"
                isDestructive={false}
            />
        </div>
    );
}

export default Chatbot;
