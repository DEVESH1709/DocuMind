import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Play, FileText } from 'lucide-react';

/**
 * Splits plain text nodes into text + clickable timestamp pills ([MM:SS])
 * + clickable citation pills (【Filename.pdf】).
 */
function renderInteractiveText(text, onTimestampClick, onCitationClick, keyPrefix = 't') {
  if (typeof text !== 'string') return text;

  const tokenRegex = /(【([^】]+)】|(\[|\()(\d{1,2}):(\d{2})(\]|\)))/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[2]) {
      // Citation tag: 【Filename.pdf】
      const docName = match[2].trim();
      parts.push(
        <button
          key={`${keyPrefix}-cite-${match.index}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onCitationClick) onCitationClick(docName);
          }}
          className="inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500 hover:text-white text-[11px] font-semibold border border-indigo-400/35 transition-all cursor-pointer active:scale-95 align-baseline"
          title={`Inspect source: ${docName}`}
        >
          <FileText size={10} className="shrink-0" />
          <span className="truncate max-w-[180px]">{docName}</span>
        </button>
      );
    } else if (match[4] && match[5]) {
      // Timestamp: [MM:SS] or (MM:SS)
      const mins = parseInt(match[4], 10);
      const secs = parseInt(match[5], 10);
      const totalSeconds = mins * 60 + secs;
      parts.push(
        <button
          key={`${keyPrefix}-ts-${match.index}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onTimestampClick) onTimestampClick(totalSeconds);
          }}
          className="inline-flex items-center mx-0.5 px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white text-[11px] font-bold border border-blue-500/35 transition-all cursor-pointer active:scale-95 align-baseline"
          title={`Jump to ${match[4]}:${match[5]}`}
        >
          <Play size={8} className="mr-1 fill-current shrink-0" />
          {match[4]}:{match[5]}
        </button>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

function processChildren(children, onTimestampClick, onCitationClick, keyPrefix) {
  return React.Children.map(children, (child, idx) => {
    if (typeof child === 'string') {
      return renderInteractiveText(child, onTimestampClick, onCitationClick, `${keyPrefix}-${idx}`);
    }
    return child;
  });
}

export default function MarkdownMessage({ text, onTimestampClick, onCitationClick, className = '' }) {
  if (!text) return null;

  const wrap = (children, prefix) =>
    processChildren(children, onTimestampClick, onCitationClick, prefix);

  return (
    <div className={`markdown-body space-y-2 text-[#e2e8f8] text-xs sm:text-[13px] leading-relaxed ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="font-black text-white text-base sm:text-lg mt-3 mb-1.5 tracking-tight">
              {wrap(children, 'h1')}
            </h2>
          ),
          h2: ({ children }) => (
            <h3 className="font-extrabold text-white text-sm sm:text-base mt-3 mb-1 tracking-tight">
              {wrap(children, 'h2')}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="font-bold text-[#f0f4ff] text-xs sm:text-sm mt-2.5 mb-1 tracking-tight">
              {wrap(children, 'h3')}
            </h4>
          ),
          p: ({ children }) => (
            <p className="leading-relaxed text-[#e2e8f8]">
              {wrap(children, 'p')}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-white">
              {wrap(children, 'strong')}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#cbd5f5]">
              {wrap(children, 'em')}
            </em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1 text-[#e2e8f8]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1 text-[#e2e8f8]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed marker:text-blue-400">
              {wrap(children, 'li')}
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className="pl-3 border-l-2 border-blue-500/70 italic text-blue-200/85 my-2 py-1.5 pr-3 rounded-r-xl"
              style={{ background: 'rgba(37,99,235,0.08)' }}
            >
              {children}
            </blockquote>
          ),
          code: ({ inline, children }) =>
            inline !== false ? (
              <code className="px-1.5 py-0.5 rounded bg-blue-950/70 text-blue-300 font-mono text-[11px] border border-blue-800/40">
                {children}
              </code>
            ) : (
              <pre className="p-3 rounded-xl bg-[#050810] border border-blue-900/40 overflow-x-auto text-[11px] font-mono text-blue-200 my-2">
                <code>{children}</code>
              </pre>
            ),
          table: ({ children }) => (
            <div className="my-2.5 overflow-x-auto rounded-xl border border-blue-900/40 bg-[#060a12]">
              <table className="w-full text-left text-xs border-collapse">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-blue-900/40 bg-blue-950/40 text-blue-300 font-semibold">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-blue-900/20">{children}</tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-blue-900/10 transition-colors">{children}</tr>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 whitespace-nowrap font-bold">{wrap(children, 'th')}</th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-[#c8d8f0]">{wrap(children, 'td')}</td>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
            >
              {children}
            </a>
          )
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
