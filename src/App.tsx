import { useState } from 'react';
import {
  Activity, ArrowDown, ArrowUp, Bot, Boxes, Check, ChevronDown,
  CircleHelp, Code2, Command, FileText, FolderKanban, Globe2,
  LayoutDashboard, Menu, MessageSquare, MoreHorizontal, Paperclip,
  Plus, Settings2, ShieldCheck, Smartphone, Sparkles, Terminal, X,
} from 'lucide-react';

type Section = 'Assistant' | 'Projects' | 'Website Studio' | 'App Studio' | 'Knowledge' | 'Settings';
type ChatMessage = { role: 'user' | 'assistant'; text: string };

const API_BASE_URL = (import.meta.env.VITE_NEXUS_API_URL as string | undefined)?.trim() ?? '';
const apiConfigured = API_BASE_URL.length > 0;

const navItems: { label: Section; icon: typeof MessageSquare; note?: string }[] = [
  { label: 'Assistant', icon: MessageSquare },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Website Studio', icon: Code2 },
  { label: 'App Studio', icon: Smartphone },
  { label: 'Knowledge', icon: Boxes },
  { label: 'Settings', icon: Settings2 },
];

const suggestions = [
  { icon: Code2, title: 'Build a website', detail: 'Plan, design and create a web project', prompt: 'Help me plan and build a modern website.' },
  { icon: Smartphone, title: 'Create a mobile app', detail: 'Start an Android or iOS app', prompt: 'Help me plan a cross-platform mobile app.' },
  { icon: Globe2, title: 'Research a topic', detail: 'Find information and organise sources', prompt: 'Help me research a topic and organise reliable sources.' },
  { icon: FileText, title: 'Work with files', detail: 'Create, review and organise project files', prompt: 'Help me organise files for a new project.' },
];

function App() {
  const [activeSection, setActiveSection] = useState<Section>('Assistant');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [connectionError, setConnectionError] = useState('');

  const sendMessage = async () => {
    const clean = prompt.trim();
    if (!clean || isSending) return;
    const userMessage: ChatMessage = { role: 'user', text: clean };
    const history = [...messages, userMessage].slice(-12).map(({ role, text }) => ({ role, content: text }));
    setMessages((current) => [...current, userMessage]);
    setPrompt('');
    setActiveSection('Assistant');
    setConnectionError('');
    if (!API_BASE_URL) {
      setConnectionError('The free AI server is not configured yet. Deploy the Cloudflare Worker using worker/README.md, then add its URL as the GitHub Actions variable VITE_NEXUS_API_URL.');
      return;
    }
    setIsSending(true);
    try {
      const response = await fetch(API_BASE_URL.replace(/\/+$/, '') + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const payload: { reply?: string; error?: string } = await response.json();
      if (!response.ok) throw new Error(payload.error || 'The AI server returned error ' + response.status + '.');
      if (!payload.reply) throw new Error('The AI server returned an empty response. Please try again.');
      setMessages((current) => [...current, { role: 'assistant', text: payload.reply! }]);
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : 'Could not connect to the NEXUS AI server.');
    } finally {
      setIsSending(false);
    }
  };

  const chooseSuggestion = (value: string) => {
    setPrompt(value);
    document.querySelector<HTMLTextAreaElement>('.prompt-input')?.focus();
  };

  const changeSection = (section: Section) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section !== 'Assistant') setMessages([]);
  };

  const pageTitle = activeSection === 'Assistant' ? 'AI Workspace' : activeSection;

  return (
    <div className="app-shell">
      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Command size={19} strokeWidth={2.4} /></div>
          <div className="brand-name">NEXUS<span>AI</span><small>INTELLIGENCE WORKSPACE</small></div>
          <button className="icon-button mobile-close" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)}><X size={18} /></button>
        </div>

        <button className="new-chat" onClick={() => { setMessages([]); setActiveSection('Assistant'); }}>
          <Plus size={17} /> <span>New conversation</span><kbd>⌘ K</kbd>
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeSection === label ? 'active' : ''}`} onClick={() => changeSection(label)}>
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {label === 'Knowledge' && <span className="nav-count">0</span>}
            </button>
          ))}
        </nav>

        <div className="nav-label projects-label">RECENT PROJECTS <button aria-label="Add project" onClick={() => changeSection('Projects')}><Plus size={14} /></button></div>
        <div className="recent-projects">
          <button className="recent-project" onClick={() => changeSection('Projects')}><span className="project-dot blue" />NEXUS interface</button>
          <button className="recent-project muted" onClick={() => changeSection('Projects')}><span className="project-dot violet" />No other projects yet</button>
        </div>

        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-top"><span>WORKSPACE STATUS</span><Activity size={14} /></div>
            <div className="usage-title">{apiConfigured ? "Gemma 4 · Free AI" : "Backend not configured"}</div>
            <div className="usage-bar"><span /></div>
            <div className="usage-caption">{apiConfigured ? "Cloudflare Free AI · endpoint configured" : "Waiting for secure server URL"}</div>
          </div>
          <button className="profile-row" onClick={() => changeSection('Settings')}>
            <div className="avatar">N</div>
            <div className="profile-text"><strong>Local workspace</strong><span>Setup in progress</span></div>
            <MoreHorizontal size={18} className="profile-more" />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-toggle" aria-label="Open menu" onClick={() => setMobileMenuOpen(true)}><Menu size={19} /></button>
            <span className="breadcrumb-muted">Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageTitle}</strong>
          </div>
          <div className="topbar-right">
            <button className="help-link" onClick={() => setShowInfo(!showInfo)}><CircleHelp size={16} /> <span>How it works</span></button>
            <div className="top-divider" />
            <div className="preview-pill"><span className={apiConfigured ? "status-dot" : "status-dot status-dot-warning"} /> {apiConfigured ? "AI endpoint configured" : "Backend setup needed"}</div>
          </div>
        </header>

        {showInfo && (
          <div className="info-banner">
            <div><strong>NEXUS AI workspace</strong><p>Messages are sent to the secure server only when its endpoint is configured. No paid API key is needed; requests stop at the free daily limit.</p></div>
            <button className="icon-button" aria-label="Dismiss information" onClick={() => setShowInfo(false)}><X size={17} /></button>
          </div>
        )}

        {activeSection === 'Assistant' ? (
          <div className="workspace-content">
            <div className="welcome-block">
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR INTELLIGENT WORKSPACE</div>
              <div className="welcome-icon"><Sparkles size={23} /></div>
              <h1>Ideas become <span>real.</span></h1>
              <p className="welcome-subtitle">Think it through. Build it. Make it better.<br className="desktop-break" /> Your work starts with a conversation.</p>
            </div>

            {messages.length === 0 ? (
              <>
                <div className="prompt-card">
                  <textarea
                    className="prompt-input"
                    rows={2}
                    placeholder="Ask NEXUS to help you build something..."
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }}
                    aria-label="Message NEXUS AI"
                  />
                  <div className="prompt-actions">
                    <div className="prompt-tools"><button className="tool-button" title="File uploads are not connected yet" disabled><Paperclip size={16} /><span>Attach</span></button><span className="tool-separator" /><span className="model-label"><span className="model-dot" /> {apiConfigured ? "Gemma 4 · Free AI · Pro" : "Secure AI server not set"} <ChevronDown size={13} /></span></div>
                    <button className="send-button" onClick={sendMessage} disabled={!prompt.trim() || isSending} aria-label="Send message"><ArrowUp size={18} /></button>
                  </div>
                </div>
                <div className="suggestion-heading"><span>GET STARTED</span><span className="suggestion-hint">Choose a starting point</span></div>
                <div className="suggestion-grid">
                  {suggestions.map(({ icon: Icon, title, detail, prompt: suggestedPrompt }) => (
                    <button className="suggestion-card" key={title} onClick={() => chooseSuggestion(suggestedPrompt)}>
                      <div className="suggestion-icon"><Icon size={18} /></div>
                      <div className="suggestion-copy"><strong>{title}</strong><span>{detail}</span></div>
                      <ArrowUp size={15} className="suggestion-arrow" />
                    </button>
                  ))}
                </div>
                <div className="capability-note"><ShieldCheck size={15} /><span>Designed with permissions, private project spaces and human approval for important actions.</span></div>
              </>
            ) : (
              <div className="conversation-panel">
                <div className="conversation-head"><span>NEW CONVERSATION</span><button className="text-button" onClick={() => setMessages([])}>Clear chat</button></div>
                <div className="messages-list">
                  {messages.map((message, index) => (
                    <div className={`message-row ${message.role}`} key={`${message.role}-${index}`}>
                      <div className={`message-avatar ${message.role === 'assistant' ? 'ai-avatar' : ''}`}>{message.role === 'assistant' ? <Sparkles size={15} /> : 'Y'}</div>
                      <div className="message-body"><span className="message-author">{message.role === 'assistant' ? 'NEXUS AI' : 'YOU'}</span><p>{message.text}</p></div>
                    </div>
                  ))}
                  {isSending && (
                    <div className="message-row assistant" aria-live="polite">
                      <div className="message-avatar ai-avatar"><Sparkles size={15} /></div>
                      <div className="message-body"><span className="message-author">NEXUS AI · THINKING</span><p>Working through your request...</p></div>
                    </div>
                  )}
                  {connectionError && <div className="connection-error" role="alert">{connectionError}</div>}
                </div>
                <div className="conversation-compose">
                  <textarea className="prompt-input compact-input" rows={2} placeholder="Write another message..." value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} />
                  <button className="send-button" onClick={sendMessage} disabled={!prompt.trim() || isSending} aria-label="Send message"><ArrowUp size={18} /></button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <SectionPage section={activeSection} onBack={() => changeSection('Assistant')} />
        )}

        <footer className="main-footer"><span><span className="footer-dot" /> NEXUS AI is in early development</span><span>Built for ideas that go further <span className="footer-star">✳</span></span></footer>
      </main>

      <aside className="context-panel">
        <div className="context-header"><span>PROJECT CONTEXT</span><button className="icon-button" aria-label="More context options"><MoreHorizontal size={18} /></button></div>
        <div className="context-empty">
          <div className="context-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-core"><Bot size={22} /></div></div>
          <strong>No active project</strong>
          <p>Start a project to give your assistant files, goals and context to work with.</p>
          <button className="outline-button" onClick={() => changeSection('Projects')}><Plus size={15} /> Create project</button>
        </div>
        <div className="context-section">
          <div className="context-title">AVAILABLE TOOLS <span>0 / 4</span></div>
          {[
            { icon: Globe2, label: 'Web research' },
            { icon: Terminal, label: 'Code execution' },
            { icon: FileText, label: 'File workspace' },
            { icon: Boxes, label: 'Project memory' },
          ].map(({ icon: Icon, label }) => <div className="tool-status" key={label}><span><Icon size={15} />{label}</span><span className="tool-off">Not connected</span></div>)}
        </div>
        <div className="security-note"><ShieldCheck size={16} /><div><strong>Built with safety in mind</strong><span>Project actions will require the right permissions and approval.</span></div></div>
      </aside>
    </div>
  );
}

function SectionPage({ section, onBack }: { section: Section; onBack: () => void }) {
  const content: Record<Exclude<Section, 'Assistant'>, { icon: typeof LayoutDashboard; title: string; description: string; bullets: string[] }> = {
    Projects: { icon: FolderKanban, title: 'Your projects, in one place.', description: 'Keep your ideas, files, tasks and build history organised.', bullets: ['Project folders and file trees', 'Saved plans and task lists', 'Version history and previews'] },
    'Website Studio': { icon: Code2, title: 'Turn an idea into a website.', description: 'A workspace for planning, generating, previewing and improving websites.', bullets: ['Visual website planning', 'Code editor and live preview', 'Testing and deployment workflow'] },
    'App Studio': { icon: Smartphone, title: 'Build for mobile.', description: 'Plan cross-platform apps and prepare Android and iOS builds.', bullets: ['App screens and navigation', 'Android APK build workflow', 'iOS IPA build workflow'] },
    Knowledge: { icon: Boxes, title: 'A library that gets more useful.', description: 'Approved project knowledge, reusable skills and feedback.', bullets: ['Saved project context', 'Versioned skills and instructions', 'Feedback and quality evaluations'] },
    Settings: { icon: Settings2, title: 'Configure your workspace.', description: 'AI provider, account, privacy and connected services will live here.', bullets: ['AI provider and model settings', 'Connected tools and permissions', 'Privacy, usage and account settings'] },
  };
  const data = content[section as Exclude<Section, 'Assistant'>];
  const Icon = data.icon;
  return (
    <div className="section-page">
      <div className="section-page-card">
        <div className="section-icon"><Icon size={23} /></div>
        <div className="section-kicker">NEXUS WORKSPACE</div>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <div className="planned-list">{data.bullets.map((item) => <div key={item}><Check size={15} />{item}</div>)}</div>
        <div className="coming-soon"><span className="coming-dot" /> Planned feature <span className="coming-divider">·</span> Backend not connected</div>
        <button className="back-button" onClick={onBack}> <ArrowDown size={15} className="back-arrow" /> Return to assistant</button>
      </div>
    </div>
  );
}

export default App;
