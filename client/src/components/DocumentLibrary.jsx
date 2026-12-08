import React, { useState, useMemo } from 'react';
import { FileText, Music, Video, Loader2, X, Play, Search, Sparkles, FolderOpen } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import { cleanSnippet } from '../utils/textUtils';

function DocumentLibrary({ files, loading, onDelete, onSelectMedia, onInspectFile, activeMediaId }) {
    const [fileToDelete, setFileToDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');

    const getIcon = (type, filename = '') => {
        const isAudio = type === 'audio' || /\.(mp3|wav|m4a)$/i.test(filename);
        const isVideo = type === 'video' || /\.(mp4|mov|webm)$/i.test(filename);
        if (isAudio) return <Music size={16} className="text-cyan-400" />;
        if (isVideo) return <Video size={16} className="text-indigo-400" />;
        if (type === 'pdf' || filename.toLowerCase().endsWith('.pdf')) return <FileText size={16} className="text-rose-400" />;
        return <FileText size={16} className="text-slate-400" />;
    };

    const filteredByType = useMemo(() => files.filter(f => {
        if (filterType === 'all') return true;
        if (filterType === 'pdf') return f.type === 'pdf' || f.filename?.toLowerCase().endsWith('.pdf');
        if (filterType === 'audio') return f.type === 'audio' || /\.(mp3|wav|m4a)$/i.test(f.filename || '');
        if (filterType === 'video') return f.type === 'video' || /\.(mp4|mov|webm)$/i.test(f.filename || '');
        return true;
    }), [files, filterType]);

    const filteredFiles = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return filteredByType;
        return filteredByType.filter(f =>
            (f.filename || '').toLowerCase().includes(q) ||
            (f.summary && cleanSnippet(f.summary).toLowerCase().includes(q))
        );
    }, [filteredByType, searchQuery]);

    if (loading && files.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-8 rounded-xl border border-white/5 text-center" style={{ background: '#0f1624' }}>
                <Loader2 size={20} className="text-blue-500 animate-spin mb-2" />
                <p className="text-xs text-[#8899bb]">Loading...</p>
            </div>
        );
    }

    if (files.length === 0) {
        return (
                <div className="flex flex-col items-center justify-center py-8 rounded-xl border border-white/5 text-center" style={{ background: '#0f1624' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 border border-blue-500/20" style={{ background: 'rgba(37,99,235,0.08)' }}>
                        <FolderOpen size={18} className="text-blue-400" />
                    </div>
                    <h4 className="text-xs font-semibold text-[#f0f4ff]">No files yet</h4>
                    <p className="text-[11px] text-[#8899bb] mt-1 max-w-[200px] leading-relaxed">Upload documents or media above to get started.</p>
                </div>
                );
    }

                const counts = {
                    all:   files.length,
        pdf:   files.filter(f => f.type === 'pdf' || f.filename?.toLowerCase().endsWith('.pdf')).length,
        audio: files.filter(f => f.type === 'audio' || /\.(mp3|wav|m4a)$/i.test(f.filename || '')).length,
        video: files.filter(f => f.type === 'video' || /\.(mp4|mov|webm)$/i.test(f.filename || '')).length,
    };

                const emptyFilterCopy = {
                    all: 'No files uploaded yet.',
                pdf: 'No PDF documents uploaded yet.',
                audio: 'No audio files uploaded yet.',
                video: 'No video files uploaded yet.'
    };

    return (
        <div className="space-y-2.5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#f0f4ff] uppercase tracking-wider">Documents</span>
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold text-blue-300 border border-blue-500/25" style={{ background: 'rgba(37,99,235,0.12)' }}>
                        {files.length}
                    </span>
                </div>
                {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery('')} className="text-[11px] text-blue-400 hover:text-blue-300 font-medium cursor-pointer">
                        Clear
                    </button>
                )}
            </div>

            <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8899bb]" />
                <input
                    type="text"
                    placeholder="Search files..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full border border-white/10 rounded-lg pl-7 pr-7 py-1.5 text-xs text-[#f0f4ff] placeholder:text-[#8899bb]/50 focus:outline-none focus:border-blue-500/50 transition-all"
                    style={{ background: '#050810' }}
                />
                {searchQuery && (
                    <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8899bb] hover:text-white cursor-pointer"
                        aria-label="Clear search"
                    >
                        <X size={12} />
                    </button>
                )}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {[
                    { id: 'all', label: 'All' },
                    { id: 'pdf', label: 'PDFs' },
                    { id: 'audio', label: 'Audio' },
                    { id: 'video', label: 'Video' }
                ].map(({ id, label }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setFilterType(id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap border ${
                            filterType === id
                                ? 'text-white border-blue-500/40'
                                : 'text-[#8899bb] border-white/8 hover:text-[#f0f4ff]'
                        }`}
                        style={filterType === id ? { background: 'linear-gradient(135deg, #2563eb, #4f46e5)' } : { background: 'rgba(22,31,51,0.5)' }}
                    >
                        {label} <span className="opacity-75">{counts[id]}</span>
                    </button>
                ))}
            </div>

            {files.length > 1 && (
                <div className="flex items-center gap-2 p-2 rounded-lg border border-blue-500/20 text-xs" style={{ background: 'rgba(37,99,235,0.07)' }}>
                    <Sparkles size={11} className="text-blue-400 shrink-0" />
                    <p className="text-[11px] text-[#c8d8f0]">AI cross-referencing <strong className="text-white">{files.length} files</strong></p>
                </div>
            )}

            <div className="flex flex-col gap-2">
                {filteredFiles.map((file, idx) => {
                    const isMedia = ['audio', 'video'].includes(file.type) || /\.(mp4|mp3|wav|m4a|mov|webm)$/i.test(file.filename || '');
                    const isActive = activeMediaId === (file._id || file.id);
                    const snippet = cleanSnippet(file.summary) || 'Indexed & ready for analysis.';

                    return (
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
                            className="group relative border-shining-dark-blue rounded-xl p-3 transition-all cursor-pointer hover:border-blue-500/60"
                            style={{ background: '#0f1624' }}
                            title="Click to inspect document content"
                        >
                            <button
                                type="button"
                                onClick={e => { e.stopPropagation(); setFileToDelete(file); }}
                                className="absolute top-2 right-2 p-1 rounded-lg text-[#8899bb] hover:text-red-400 opacity-60 group-hover:opacity-100 hover:bg-red-500/10 transition-all cursor-pointer"
                                title="Remove"
                            >
                                <X size={12} />
                            </button>

                            <div className="flex items-start gap-2.5 pr-5">
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center border border-white/10 shrink-0 mt-0.5" style={{ background: 'rgba(8,12,20,0.8)' }}>
                                    {getIcon(file.type, file.filename)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-semibold text-[#f0f4ff] truncate" title={file.filename}>{file.filename}</h4>
                                    <p className="text-[11px] text-[#9aa8c7] mt-1 line-clamp-3 leading-normal">
                                        {snippet}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                    <span className="text-[9px] uppercase tracking-widest font-semibold text-[#9aa8c7]">Ready · Click to inspect</span>
                                </div>
                                {isMedia && (
                                    <button
                                        type="button"
                                        onClick={e => { e.stopPropagation(); onSelectMedia && onSelectMedia(file); }}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                                            isActive ? 'text-white border-blue-500/40' : 'text-blue-400 hover:text-white border-blue-600/30'
                                        }`}
                                        style={isActive ? { background: 'linear-gradient(135deg, #2563eb, #4f46e5)' } : { background: 'rgba(37,99,235,0.1)' }}
                                    >
                                        <Play size={9} className="fill-current" />
                                        {isActive ? 'Playing' : 'Play'}
                                    </button>
                                )}
                            </div>
                        </div>
                                        );
                                    })}

                                    {filteredFiles.length === 0 && (
                    <div className="py-6 px-3 text-center text-[#8899bb] rounded-xl border border-white/5 space-y-2" style={{ background: '#0f1624' }}>
                        <Search size={14} className="mx-auto opacity-40" />
                        {searchQuery.trim() ? (
                            <>
                                <p className="text-xs">No documents match "{searchQuery.trim()}"</p>
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 cursor-pointer underline"
                                >
                                    Clear search
                                </button>
                            </>
                        ) : (
                            <p className="text-xs">{emptyFilterCopy[filterType] || 'No files found.'}</p>
                        )}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={Boolean(fileToDelete)}
                onClose={() => setFileToDelete(null)}
                onConfirm={() => { if (fileToDelete) { onDelete(fileToDelete._id || fileToDelete.id); setFileToDelete(null); } }}
                title="Remove Document?"
                message={`Remove "${fileToDelete?.filename}" from your knowledge base?`}
                confirmText="Remove"
                isDestructive={true}
            />
        </div>
                                );
}

                                export default DocumentLibrary;
