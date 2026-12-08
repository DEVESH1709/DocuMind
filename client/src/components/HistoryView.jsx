import React, { useState } from 'react';
import { History, FileText, Music, Video, MessageSquare, ArrowLeft, Trash2, Calendar, Play, Clock, Search, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import ConfirmModal from './ConfirmModal';
import MarkdownMessage from './MarkdownMessage';
import { cleanSnippet, pluralize } from '../utils/textUtils';

function HistoryView({ files = [], onBackToWorkspace, onSelectMedia, onTimestampClick, onCitationClick, onInspectFile }) {
    const { success } = useToast();
    const [chatLogs, setChatLogs] = useState(() => {
        try {
            const saved = localStorage.getItem('documind_chat_history');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [showClearModal, setShowClearModal] = useState(false);

    const handleClear = () => {
        localStorage.removeItem('documind_chat_history');
        setChatLogs([]);
        success('Chat history cleared.', 'Cleared');
    };

    const getIcon = (type, filename = '') => {
        const isAudio = type === 'audio' || /\.(mp3|wav|m4a)$/i.test(filename);
        const isVideo = type === 'video' || /\.(mp4|mov|webm)$/i.test(filename);
        if (isAudio) return <Music size={18} className="text-blue-400" />;
        if (isVideo) return <Video size={18} className="text-indigo-400" />;
        if (type === 'pdf' || filename.toLowerCase().endsWith('.pdf')) return <FileText size={18} className="text-rose-400" />;
        return <FileText size={18} className="text-slate-400" />;
    };

    const formatDate = (ts) => {
        if (!ts) return 'Recently';
        try {
            return new Date(ts > 1e11 ? ts : ts * 1000).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Recently';
        }
    };

    const q = searchTerm.trim().toLowerCase();
    const fFiles = files.filter(f =>
        !q ||
        (f.filename || '').toLowerCase().includes(q) ||
        cleanSnippet(f.summary || '').toLowerCase().includes(q)
    );
    const fChats = chatLogs.filter(c =>
        !q ||
        (c.question || '').toLowerCase().includes(q) ||
        (c.answer || '').toLowerCase().includes(q)
    );

    const TABS = [
        { id: 'all', label: 'All Activity' },
        { id: 'documents', label: `Documents (${fFiles.length})` },
        { id: 'chat', label: `Chat Queries (${fChats.length})` }
    ];

    const mediaCount = files.filter(
        f => f.type === 'audio' || f.type === 'video' || (f.filename && /\.(mp4|mp3|wav|m4a)$/i.test(f.filename))
    ).length;

    return (
        <div className="flex flex-col space-y-4 max-w-[1400px] mx-auto pb-12 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl border border-white/8" style={{ background: '#0f1624' }}>
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={onBackToWorkspace}
                        className="p-2 rounded-xl text-[#9aa8c7] hover:text-[#f0f4ff] hover:bg-white/5 transition-colors cursor-pointer border border-white/10 shrink-0"
                        style={{ background: 'rgba(22,31,51,0.5)' }}
                        title="Back to Workspace"
                    >
                        <ArrowLeft size={15} />
                    </button>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <History size={15} className="text-blue-500 shrink-0" />
                            <h2 className="text-base sm:text-xl font-black text-[#f0f4ff] tracking-tight truncate">History & Activity</h2>
                        </div>
                        <p className="text-[11px] text-[#9aa8c7] mt-0.5">Indexed documents and past chat queries</p>
                    </div>
                    <p className="text-[11px] text-[#9aa8c7] mt-0.5">Indexed documents and past chat queries</p>
                </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                    <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8899bb]" />
                    <input
                        type="text"
                        placeholder="Filter history..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="border border-white/10 rounded-xl pl-7 pr-7 py-1.5 text-xs text-[#f0f4ff] placeholder:text-[#8899bb]/50 focus:outline-none focus:border-blue-500/50 transition-all w-full sm:w-52"
                        style={{ background: '#050810' }}
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8899bb] hover:text-white cursor-pointer"
                            aria-label="Clear filter"
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="p-3 sm:p-4 rounded-xl border-shining-dark-blue flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left" style={{ background: '#0f1624' }}>
                    <div className="p-1.5 sm:p-2 rounded-xl border border-blue-500/30 text-blue-400 shrink-0" style={{ background: 'rgba(37,99,235,0.12)' }}>
                        <FileText size={14} />
                    </div>
                    <div>
                        <span className="text-lg sm:text-2xl font-black text-[#f0f4ff] block">{files.length}</span>
                        <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#9aa8c7]">Indexed Files</p>
                    </div>
                </div>
                <div className="p-3 sm:p-4 rounded-xl border-shining-dark-blue flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left" style={{ background: '#0f1624' }}>
                    <div className="p-1.5 sm:p-2 rounded-xl border border-indigo-500/30 text-indigo-400 shrink-0" style={{ background: 'rgba(99,102,241,0.12)' }}>
                        <Video size={14} />
                    </div>
                    <div>
                        <span className="text-lg sm:text-2xl font-black text-[#f0f4ff] block">{mediaCount}</span>
                        <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#9aa8c7]">Media Files</p>
                    </div>
                </div>
                <div className="p-3 sm:p-4 rounded-xl border-shining-dark-blue flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left" style={{ background: '#0f1624' }}>
                    <div className="p-1.5 sm:p-2 rounded-xl border border-emerald-500/30 text-emerald-400 shrink-0" style={{ background: 'rgba(16,185,129,0.12)' }}>
                        <MessageSquare size={14} />
                    </div>
                    <div>
                        <span className="text-lg sm:text-2xl font-black text-[#f0f4ff] block">{chatLogs.length}</span>
                        <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#9aa8c7]">Q&A Queries</p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {TABS.map(({ id, label }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                            activeTab === id ? 'text-white border-blue-500/40' : 'text-[#9aa8c7] border-white/10 hover:text-[#f0f4ff]'
                        }`}
                    style={activeTab === id ? { background: 'linear-gradient(135deg, #2563eb, #4f46e5)' } : { background: 'rgba(22,31,51,0.5)' }}
                >
                    {label}
                </button>
            ))}
        </div>

            <div className={`grid grid-cols-1 ${activeTab === 'all' ? 'lg:grid-cols-2' : 'lg:grid-cols-1'} gap-4 items-start`}>
                {(activeTab === 'all' || activeTab === 'documents') && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between px-0.5">
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#9aa8c7]">Indexed Files</h3>
                            <span className="text-[11px] text-[#9aa8c7]">{pluralize(fFiles.length, 'item')}</span>
                        </div>
                        {files.length === 0 ? (
                            <div className="p-6 rounded-2xl border border-white/8 text-center text-[#9aa8c7] text-xs" style={{ background: '#0f1624' }}>
                                No documents uploaded yet. Upload files in the Workspace tab.
                            </div>
                        ) : fFiles.length === 0 ? (
                        <div className="p-6 rounded-2xl border border-white/8 text-center text-[#9aa8c7] text-xs space-y-2" style={{ background: '#0f1624' }}>
                            <p>No documents match "{searchTerm.trim()}"</p>
                            <button type="button" onClick={() => setSearchTerm('')} className="text-blue-400 hover:text-blue-300 underline font-semibold cursor-pointer">
                                Clear filter
                            </button>
                        </div>
                    ) : (
                        fFiles.map((file, idx) => (
                            <div
                                key={file._id || idx}
                                onClick={() => onInspectFile && onInspectFile(file)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        onInspectFile && onInspectFile(file);
                                    }
                                }}
                                className="p-4 rounded-2xl border-shining-dark-blue hover:border-blue-500/50 transition-all space-y-2.5 cursor-pointer"
                                style={{ background: '#0f1624' }}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="p-1.5 rounded-xl border border-white/10 shrink-0" style={{ background: 'rgba(8,12,20,0.8)' }}>
                                            {getIcon(file.type, file.filename)}
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="text-xs sm:text-sm font-bold text-[#f0f4ff] truncate" title={file.filename}>{file.filename}</h4>
                                            <div className="flex items-center gap-1 text-[10px] text-[#9aa8c7] mt-0.5">
                                                <Calendar size={10} />
                                                <span>{formatDate(file.uploaded_at)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {(['audio', 'video'].includes(file.type) || (file.filename && /\.(mp4|mp3|wav|m4a)$/i.test(file.filename))) && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onSelectMedia) onSelectMedia(file);
                                                if (onBackToWorkspace) onBackToWorkspace();
                                            }}
                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-blue-400 hover:text-white border border-blue-500/35 text-xs font-semibold cursor-pointer transition-all shrink-0"
                                            style={{ background: 'rgba(37,99,235,0.1)' }}
                                        >
                                            <Play size={9} className="fill-current" /> Play
                                        </button>
                                    )}
                                    </div>
                                    <div className="p-2.5 rounded-xl border border-white/5" style={{ background: '#050810' }}>
                                        <p className="text-[11px] text-[#9aa8c7] leading-normal line-clamp-3">
                                            {cleanSnippet(file.summary) || 'Indexed & ready.'}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {(activeTab === 'all' || activeTab === 'chat') && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between px-0.5">
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#9aa8c7]">Past Chat Answers</h3>
                            <span className="text-[11px] text-[#9aa8c7]">{pluralize(fChats.length, 'record')}</span>
                        </div>
                        {chatLogs.length === 0 ? (
                            <div className="p-6 rounded-2xl border border-white/8 text-center text-[#9aa8c7] text-xs" style={{ background: '#0f1624' }}>
                                No chat queries recorded yet. Ask questions in the Workspace tab.
                            </div>
                        ) : fChats.length === 0 ? (
                            <div className="p-6 rounded-2xl border border-white/8 text-center text-[#9aa8c7] text-xs space-y-2" style={{ background: '#0f1624' }}>
                                <p>No chat queries match "{searchTerm.trim()}"</p>
                                <button type="button" onClick={() => setSearchTerm('')} className="text-blue-400 hover:text-blue-300 underline font-semibold cursor-pointer">
                                    Clear filter
                                </button>
                            </div>
                        ) : (
                            fChats.map((chat, idx) => (
                                <div key={chat.id || idx} className="p-4 rounded-2xl border-shining-dark-blue hover:border-blue-500/50 transition-all space-y-2.5" style={{ background: '#0f1624' }}>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-blue-300 border border-blue-500/35 px-2.5 py-0.5 rounded-lg line-clamp-1 max-w-[75%]" style={{ background: 'rgba(37,99,235,0.12)' }} title={chat.question}>
                                            Q: {chat.question}
                                        </span>
                                        <div className="flex items-center gap-1 text-[10px] text-[#9aa8c7] shrink-0">
                                            <Clock size={9} />
                                            <span>{chat.time || 'Recent'}</span>
                                        </div>
                                    </div>
                                    <div className="p-3 rounded-xl border border-white/5" style={{ background: '#050810' }}>
                                        <MarkdownMessage
                                            text={chat.answer}
                                            onTimestampClick={(sec) => {
                                                if (onTimestampClick) onTimestampClick(sec);
                                                if (onBackToWorkspace) onBackToWorkspace();
                                            }}
                                            onCitationClick={(docName) => {
                                                if (onCitationClick) onCitationClick(docName);
                                            }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={showClearModal}
                onClose={() => setShowClearModal(false)}
                onConfirm={handleClear}
                title="Clear History?"
                message="All saved chat records will be removed. This cannot be undone."
                confirmText="Clear All"
                isDestructive={true}
            />
        </div>      
            );
}

export default HistoryView;
