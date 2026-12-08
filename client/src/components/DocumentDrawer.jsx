import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, FileText, Music, Video, Play, Clock } from 'lucide-react';
import { cleanSnippet } from '../utils/textUtils';

function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function DocumentDrawer({ file, onClose, onSelectMedia, onTimestampClick }) {
  useEffect(() => {
    if (!file) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [file, onClose]);

  if (!file) return null;

  const isMedia =
    ['audio', 'video'].includes(file.type) ||
    (file.filename && /\.(mp4|mp3|wav|m4a|mov|webm)$/i.test(file.filename));

  const cleanedSummary = cleanSnippet(file.summary);
  const cleanedText = cleanSnippet(file.text);
  const hasSegments = Array.isArray(file.segments) && file.segments.length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[99990] flex justify-end bg-[#050810]/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="w-full max-w-lg h-full flex flex-col border-l border-blue-500/30 shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200"
        style={{ background: '#0b101d' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0" style={{ background: 'rgba(8,12,20,0.85)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-blue-500/30 shrink-0" style={{ background: 'rgba(37,99,235,0.12)' }}>
              {file.type === 'audio' ? (
                <Music size={17} className="text-cyan-400" />
              ) : file.type === 'video' ? (
                <Video size={17} className="text-indigo-400" />
              ) : (
                <FileText size={17} className="text-rose-400" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#f0f4ff] truncate" title={file.filename}>
                {file.filename}
              </h3>
              <p className="text-[11px] text-[#8899bb] uppercase tracking-wider font-semibold">
                {isMedia ? 'Media Transcript & Chunks' : 'Indexed Document Preview'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-2 rounded-xl text-[#8899bb] hover:text-white hover:bg-white/10 transition-colors cursor-pointer border border-white/10 shrink-0"
            aria-label="Close document preview"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isMedia && onSelectMedia && (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-blue-500/30" style={{ background: 'rgba(37,99,235,0.1)' }}>
              <div className="text-xs text-[#c8d8f0]">
                <p className="font-bold text-white">Interactive Playback Ready</p>
                <p className="text-[11px] text-[#8899bb]">Click any timestamp below to jump directly.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectMedia(file);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer border border-blue-400/40 shrink-0"
                style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
              >
                <Play size={12} className="fill-current" /> Play Media
              </button>
            </div>
          )}

          {cleanedSummary && (
            <div className="p-4 rounded-2xl border border-white/10 space-y-1.5" style={{ background: '#0f1624' }}>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Summary</span>
              <p className="text-xs text-[#c8d8f0] leading-relaxed">{cleanedSummary}</p>
            </div>
          )}

          {hasSegments ? (
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#8899bb] block px-1">
                Timestamped Transcript ({file.segments.length} segments)
              </span>
              <div className="space-y-2">
                {file.segments.map((seg, idx) => (
                  <div
                    key={seg.id ?? idx}
                    className="p-3 rounded-xl border border-white/8 hover:border-blue-500/40 transition-colors flex items-start gap-3"
                    style={{ background: '#0f1624' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectMedia) onSelectMedia(file);
                        if (onTimestampClick) onTimestampClick(Math.floor(seg.start || 0));
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white border border-blue-500/35 text-[11px] font-bold cursor-pointer shrink-0 transition-colors"
                    >
                      <Clock size={10} />
                      {formatSec(seg.start)}
                    </button>
                    <p className="text-xs text-[#e2e8f8] leading-relaxed">{cleanSnippet(seg.text)}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#8899bb] block px-1">
                Extracted Content
              </span>
              <div className="p-4 rounded-2xl border border-white/10 text-xs text-[#cbd5f5] leading-relaxed whitespace-pre-wrap font-sans" style={{ background: '#060a12' }}>
                {cleanedText || cleanedSummary || 'Full text preview is available after indexing.'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
