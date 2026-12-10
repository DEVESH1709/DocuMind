import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, History as HistoryIcon, LogOut, Layers, PanelLeftClose, User } from 'lucide-react';
import Chatbot from './components/Chatbot';
import FileUploader from './components/FileUploader';
import MediaPlayer from './components/MediaPlayer';
import DocumentLibrary from './components/DocumentLibrary';
import DocumentDrawer from './components/DocumentDrawer';
import LandingPage from './components/LandingPage';
import HistoryView from './components/HistoryView';
import { useToast } from './context/ToastContext';
import { getDemoFiles } from './utils/demoData';
import { getUserEmailFromToken } from './utils/textUtils';
import { API_BASE_URL } from './config';

const getMediaUrl = (file) => {
  if (!file) return null;
  if (file.url) return file.url;
  if (file.media_url) return file.media_url;
  if (file.filename) return `${API_BASE_URL}/media/${encodeURIComponent(file.filename)}`;
  return null;
};

function App() {
  const { success, error, info } = useToast();
  const [token, setToken] = useState(() => {
    try { return localStorage.getItem('documind_token'); } catch { return null; }
  });
  const [isDemoMode, setIsDemoMode] = useState(() => {
    try { return sessionStorage.getItem('documind_demo') === 'true'; } catch { return false; }
  });
  const [seekCommand, setSeekCommand] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);
  const [inspectedFile, setInspectedFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [activeTab, setActiveTab] = useState('workspace');
  const [showMobileFiles, setShowMobileFiles] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const [chatMessages, setChatMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('documind_active_chat');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('documind_active_chat', JSON.stringify(chatMessages));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  useEffect(() => {
    if (!token && !isDemoMode) return;
    const targetHash = activeTab === 'history' ? '#history' : isDemoMode ? '#demo-workspace' : '#workspace';
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeTab, token, isDemoMode]);

  useEffect(() => {
    if (isDemoMode) {
      const demo = getDemoFiles();
      setFiles(demo);
      const firstMedia = demo.find(f => f.type === 'audio' || f.type === 'video');
      if (firstMedia) setActiveMedia(firstMedia);
      return;
    }

    if (!token) return;

    let cancelled = false;
    const load = async () => {
      try {
        setLoadingFiles(true);
        const res = await axios.get(`${API_BASE_URL}/files/`, { headers: { Authorization: token } });
        if (cancelled) return;
        setFiles(res.data);
        const firstMedia = res.data.find(
          f => f.type === 'audio' || f.type === 'video' || (f.filename && /\.(mp4|mp3|wav|m4a)$/i.test(f.filename))
        );
        if (firstMedia) {
          setActiveMedia(prev => prev || firstMedia);
        }
      } catch (err) {
        if (!cancelled && err.response?.status === 401) {
          localStorage.removeItem('documind_token');
          setToken(null);
          error('Session expired. Please sign in again.', 'Session Expired');
        }
      } finally {
        if (!cancelled) setLoadingFiles(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [token, isDemoMode, error]);

  const handleTryDemo = () => {
    try { sessionStorage.setItem('documind_demo', 'true'); } catch { /* ignore */ }
    setIsDemoMode(true);
    setActiveTab('workspace');
    window.history.replaceState(null, '', '#demo-workspace');
    info('Loaded sample PDF and Earnings Call audio. Try asking a question or clicking a timestamp!', 'Demo Workspace Ready');
  };

  const handleAuthSuccess = (newToken) => {
    try {
      localStorage.setItem('documind_token', newToken);
      sessionStorage.removeItem('documind_demo');
    } catch { /* ignore */ }
    setIsDemoMode(false);
    setToken(newToken);
    setChatMessages([]);
    window.history.replaceState(null, '', '#workspace');
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('documind_token');
      sessionStorage.removeItem('documind_demo');
      sessionStorage.removeItem('documind_active_chat');
    } catch { /* ignore */ }
    setToken(null);
    setIsDemoMode(false);
    setFiles([]);
    setActiveMedia(null);
    setInspectedFile(null);
    setChatMessages([]);
    setActiveTab('workspace');
    window.history.replaceState(null, '', '#');
    info(isDemoMode ? 'Exited demo workspace.' : 'You have been signed out.', 'Session Ended');
  };

  const handleUploadSuccess = (newFiles) => {
    setFiles(prev => [...newFiles, ...prev]);
    const media = newFiles.find(
      f => f.type === 'audio' || f.type === 'video' || (f.filename && /\.(mp4|mp3|wav|m4a)$/i.test(f.filename))
    );
    if (media) setActiveMedia(media);
  };

  const handleDeleteFile = async (fileId) => {
    if (isDemoMode) {
      setFiles(prev => prev.filter(f => (f._id || f.id) !== fileId));
      if (activeMedia && (activeMedia._id === fileId || activeMedia.id === fileId)) setActiveMedia(null);
      success('Demo document removed.', 'Deleted');
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/files/${fileId}`, { headers: { Authorization: token } });
      setFiles(prev => prev.filter(f => (f._id || f.id) !== fileId));
      if (activeMedia && (activeMedia._id === fileId || activeMedia.id === fileId)) setActiveMedia(null);
      success('Document removed.', 'Deleted');
    } catch {
      error('Failed to delete file.', 'Error');
    }
  };

  const handleSelectMedia = (file) => {
    setActiveMedia(file);
    setTimeout(() => document.getElementById('media-player-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };

  const handleTimestampClick = (seconds) => {
    if (!activeMedia) {
      const found = files.find(
        f => f.type === 'audio' || f.type === 'video' || (f.filename && /\.(mp4|mp3|wav|m4a)$/i.test(f.filename))
      );
      if (found) setActiveMedia(found);
    }
    setSeekCommand({ time: seconds, id: Date.now() });
    setTimeout(() => document.getElementById('media-player-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };

  const handleCitationClick = (docName) => {
    const target = docName.toLowerCase();
    const matched =
      files.find(f => (f.filename || '').toLowerCase() === target) ||
      files.find(f => (f.filename || '').toLowerCase().includes(target) || target.includes((f.filename || '').toLowerCase()));
    if (matched) {
      setInspectedFile(matched);
    } else {
      setInspectedFile({
        filename: docName,
        type: 'pdf',
        summary: `Referenced citation: ${docName}`,
        text: `Matched source reference "${docName}".`
      });
    }
  };

  if (!token && !isDemoMode) {
    return <LandingPage onLoginSuccess={handleAuthSuccess} onTryDemo={handleTryDemo} />;
  }

  const userEmail = isDemoMode ? 'demo@documind.ai' : getUserEmailFromToken(token);

  return (
    <div className="h-screen h-[100dvh] max-h-[100dvh] flex flex-col bg-[#080c14] text-[#f0f4ff] overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)', filter: 'blur(120px)' }} />
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)', filter: 'blur(100px)' }} />
      </div>

      <header className="flex-none z-50 border-b border-white/10" style={{ background: 'rgba(8,12,20,0.95)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-white text-[11px] border border-blue-500/30" style={{ background: 'linear-gradient(135deg, #1d4ed8, #4f46e5)', boxShadow: '0 0 12px rgba(37,99,235,0.35)' }}>
              DM
            </div>
            <span className="text-sm font-black tracking-tight">Docu<span className="text-blue-500">Mind</span></span>
            {isDemoMode && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-blue-300 border border-blue-500/35" style={{ background: 'rgba(37,99,235,0.15)' }}>
                Demo
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <nav className="flex items-center gap-0.5 p-0.5 rounded-xl border border-white/10" style={{ background: 'rgba(15,22,36,0.9)' }}>
              {[
                { id: 'workspace', icon: LayoutDashboard, label: 'Workspace' },
                { id: 'history', icon: HistoryIcon, label: 'History' }
              ].map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeTab === tab.id
                      ? 'bg-[#161f33] text-blue-400 border border-blue-500/30'
                      : 'text-[#9aa8c7] hover:text-[#f0f4ff]'
                      }`}
                  >
                    <TabIcon size={12} className="shrink-0" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {userEmail && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 text-[11px] text-[#c8d8f0]" style={{ background: 'rgba(15,22,36,0.7)' }} title={userEmail}>
                <User size={11} className="text-blue-400 shrink-0" />
                <span className="truncate max-w-[140px]">{userEmail}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-400 hover:text-red-300 transition-all cursor-pointer border border-red-500/25"
              style={{ background: 'rgba(239,68,68,0.08)' }}
              title={isDemoMode ? 'Exit Demo' : 'Sign out'}
            >
              <LogOut size={12} className="shrink-0" />
              <span className="hidden sm:inline">{isDemoMode ? 'Exit Demo' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 w-full max-w-[1600px] mx-auto px-3 sm:px-5 relative z-10 flex flex-col overflow-y-auto lg:overflow-hidden">
        {activeTab === 'history' && (
          <div className="flex-1 min-h-0 py-4 overflow-y-auto">
            <HistoryView
              files={files}
              onBackToWorkspace={() => setActiveTab('workspace')}
              onSelectMedia={(file) => { handleSelectMedia(file); setActiveTab('workspace'); }}
              onTimestampClick={(sec) => { handleTimestampClick(sec); setActiveTab('workspace'); }}
              onCitationClick={handleCitationClick}
              onInspectFile={(file) => setInspectedFile(file)}
            />
          </div>
        )}

        {activeTab === 'workspace' && (
          <div className="h-full flex flex-col py-2.5 min-h-0">
            <div className="flex-1 flex gap-3 lg:gap-4 min-h-0">
              <aside
                className={`hidden lg:flex flex-col h-full rounded-2xl border-shining-dark-blue overflow-hidden transition-all duration-300 ease-in-out shrink-0 ${desktopSidebarOpen ? 'w-[340px] xl:w-[380px]' : 'w-0 border-none opacity-0 pointer-events-none'
                  }`}
                style={{ background: '#0b101d' }}
              >
                <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between shrink-0" style={{ background: 'rgba(8,12,20,0.5)' }}>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg border border-blue-500/25 text-blue-400" style={{ background: 'rgba(37,99,235,0.12)' }}>
                      <Layers size={14} />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-[#f0f4ff]">Knowledge Base</h3>
                      <p className="text-[10px] text-[#9aa8c7]">{files.length} {files.length === 1 ? 'file' : 'files'}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDesktopSidebarOpen(false)}
                    className="p-1.5 rounded-lg text-[#8899bb] hover:text-[#f0f4ff] hover:bg-white/5 transition-colors cursor-pointer"
                    title="Collapse"
                  >
                    <PanelLeftClose size={14} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                  {!isDemoMode && <FileUploader token={token} onUploadSuccess={handleUploadSuccess} />}

                  {activeMedia && (
                    <section id="media-player-section" className="rounded-xl p-3 border border-white/10" style={{ background: '#0f1624' }}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5 min-w-0 pr-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                          <span className="text-xs font-semibold text-[#f0f4ff] truncate">{activeMedia.filename}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveMedia(null)}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-lg text-[#8899bb] hover:text-[#f0f4ff] border border-white/10 cursor-pointer shrink-0"
                          style={{ background: 'rgba(22,31,51,0.8)' }}
                        >
                          Close
                        </button>
                      </div>
                      <MediaPlayer
                        url={getMediaUrl(activeMedia)}
                        seekCommand={seekCommand}
                        filename={activeMedia.filename}
                        type={activeMedia.type}
                      />
                    </section>
                  )}

                  <DocumentLibrary
                    files={files}
                    loading={loadingFiles}
                    onDelete={handleDeleteFile}
                    onSelectMedia={handleSelectMedia}
                    onInspectFile={(file) => setInspectedFile(file)}
                    activeMediaId={activeMedia?._id || activeMedia?.id}
                  />
                </div>
              </aside>

              <div className="flex-1 h-full min-w-0 flex flex-col">
                <div className="lg:hidden flex items-center justify-between px-3 py-2 rounded-xl border border-white/10 mb-2.5 shrink-0" style={{ background: 'rgba(15,22,36,0.9)' }}>
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="p-1 rounded-lg border border-blue-500/25 text-blue-400 shrink-0" style={{ background: 'rgba(37,99,235,0.12)' }}>
                      <Layers size={12} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[#f0f4ff] truncate block">Knowledge Base ({files.length})</span>
                      {files.length > 0 && <span className="text-[10px] text-blue-300 truncate block max-w-[140px]">{files[0].filename}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMobileFiles(!showMobileFiles)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-blue-300 hover:text-white border border-blue-500/30 text-[11px] font-semibold cursor-pointer shrink-0"
                    style={{ background: 'rgba(37,99,235,0.12)' }}
                  >
                    {showMobileFiles ? 'Hide ✕' : '+ Files'}
                  </button>
                </div>

                {showMobileFiles && (
                  <div className="lg:hidden fixed inset-x-0 top-14 bottom-0 z-40 p-3.5 bg-[#080c14]/95 backdrop-blur-xl flex flex-col animate-in fade-in duration-200">
                    <div className="flex-1 min-h-0 rounded-2xl border-shining-dark-blue flex flex-col overflow-hidden" style={{ background: '#0b101d' }}>
                      <div className="px-4 py-3 flex items-center justify-between border-b border-white/10 shrink-0" style={{ background: 'rgba(8,12,20,0.6)' }}>
                        <span className="text-xs font-bold text-[#f0f4ff]">Knowledge Base & Upload</span>
                        <button type="button" onClick={() => setShowMobileFiles(false)} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#9aa8c7] hover:text-[#f0f4ff] hover:bg-white/10 cursor-pointer">
                          ✕ Close
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
                        {!isDemoMode && (
                          <FileUploader token={token} onUploadSuccess={(f) => { handleUploadSuccess(f); setShowMobileFiles(false); }} />
                        )}
                        <DocumentLibrary
                          files={files}
                          loading={loadingFiles}
                          onDelete={handleDeleteFile}
                          onSelectMedia={(file) => { handleSelectMedia(file); setShowMobileFiles(false); }}
                          onInspectFile={(file) => { setInspectedFile(file); setShowMobileFiles(false); }}
                          activeMediaId={activeMedia?._id || activeMedia?.id}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeMedia && (
                  <div className="lg:hidden mb-2.5 p-2.5 rounded-xl border border-white/10 flex flex-col gap-1.5 shrink-0" style={{ background: '#0f1624' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 min-w-0 pr-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                        <span className="text-xs font-semibold text-[#f0f4ff] truncate">{activeMedia.filename}</span>
                      </div>
                      <button type="button" onClick={() => setActiveMedia(null)} className="text-[10px] font-semibold px-2 py-0.5 rounded-lg text-[#8899bb] hover:text-[#f0f4ff] border border-white/10 cursor-pointer shrink-0">Close</button>
                    </div>
                    <MediaPlayer
                      url={getMediaUrl(activeMedia)}
                      seekCommand={seekCommand}
                      filename={activeMedia.filename}
                      type={activeMedia.type}
                    />
                  </div>
                )}

                <div className="flex-1 min-h-[380px] lg:min-h-0 flex flex-col">
                  <Chatbot
                    token={token}
                    isDemoMode={isDemoMode}
                    messages={chatMessages}
                    setMessages={setChatMessages}
                    onTimestampClick={handleTimestampClick}
                    onCitationClick={handleCitationClick}
                    files={files}
                    desktopSidebarOpen={desktopSidebarOpen}
                    onToggleDesktopSidebar={() => setDesktopSidebarOpen(!desktopSidebarOpen)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <DocumentDrawer
        file={inspectedFile}
        onClose={() => setInspectedFile(null)}
        onSelectMedia={(file) => {
          handleSelectMedia(file);
          setActiveTab('workspace');
        }}
        onTimestampClick={(sec) => {
          handleTimestampClick(sec);
          setActiveTab('workspace');
        }}
      />
    </div>
  );
}

export default App;
