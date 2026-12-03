import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDown, ArrowUp, Bot, Boxes, Check, ChevronRight, CircleHelp,
  Code2, Command, Download, FileText, FolderKanban, Globe2,
  Layers3, Menu, MessageSquare, MoreHorizontal, Plus, Search, Settings2,
  ShieldCheck, Smartphone, Sparkles, Trash2, X, Zap,
} from 'lucide-react';

type Section = 'Assistant' | 'Projects' | 'Website Studio' | 'App Studio' | 'Knowledge' | 'Settings';
type ChatMessage = { role: 'user' | 'assistant'; text: string };
type ProjectKind = 'Website' | 'Mobile app' | 'General';
type Project = {
  id: string;
  name: string;
  kind: ProjectKind;
  description: string;
  createdAt: string;
  updatedAt: string;
};
type KnowledgeItem = {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
};

const API_BASE_URL = (import.meta.env.VITE_NEXUS_API_URL as string | undefined)?.trim() ?? '';
const PROJECTS_KEY = 'nexus-workspace-projects-v1';
const KNOWLEDGE_KEY = 'nexus-workspace-knowledge-v1';
const API_OVERRIDE_KEY = 'nexus-workspace-api-url-v1';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : String(Date.now()) + '-' + Math.random().toString(16).slice(2);
}

function dateLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleDateString();
}

const navItems: { label: Section; icon: typeof MessageSquare }[] = [
  { label: 'Assistant', icon: MessageSquare },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Website Studio', icon: Code2 },
  { label: 'App Studio', icon: Smartphone },
  { label: 'Knowledge', icon: Boxes },
  { label: 'Settings', icon: Settings2 },
];

const suggestions = [
  { icon: Code2, title: 'Build a website', detail: 'Plan a website and its pages', prompt: 'Help me plan and build a modern website.' },
  { icon: Smartphone, title: 'Create a mobile app', detail: 'Plan an Android or iOS app', prompt: 'Help me plan a cross-platform mobile app.' },
  { icon: Globe2, title: 'Research a topic', detail: 'Organise facts and useful sources', prompt: 'Help me research a topic and organise reliable sources.' },
  { icon: FileText, title: 'Organise an idea', detail: 'Turn an idea into a clear project plan', prompt: 'Help me turn an idea into a project plan.' },
];

function App() {
  const [activeSection, setActiveSection] = useState<Section>('Assistant');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const [projects, setProjects] = useState<Project[]>(() => readLocal<Project[]>(PROJECTS_KEY, []));
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>(() => readLocal<KnowledgeItem[]>(KNOWLEDGE_KEY, []));
  const [selectedProjectId, setSelectedProjectId] = useState(() => readLocal<string>('nexus-workspace-selected-v1', ''));
  const [projectName, setProjectName] = useState('');
  const [projectKind, setProjectKind] = useState<ProjectKind>('General');
  const [projectDescription, setProjectDescription] = useState('');
  const [websiteName, setWebsiteName] = useState('');
  const [websiteAudience, setWebsiteAudience] = useState('');
  const [websiteGoal, setWebsiteGoal] = useState('');
  const [websitePages, setWebsitePages] = useState('Home, About, Contact');
  const [websiteStyle, setWebsiteStyle] = useState('Modern and minimal');
  const [appName, setAppName] = useState('');
  const [appPlatform, setAppPlatform] = useState('Android and iOS');
  const [appPurpose, setAppPurpose] = useState('');
  const [appScreens, setAppScreens] = useState('Home, Sign in, Profile');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState('General');
  const [knowledgeSearch, setKnowledgeSearch] = useState('');
  const [apiUrl, setApiUrl] = useState(() => readLocal(API_OVERRIDE_KEY, API_BASE_URL));
  const [healthStatus, setHealthStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle');
  const [healthMessage, setHealthMessage] = useState('');

  useEffect(() => localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)), [projects]);
  useEffect(() => localStorage.setItem(KNOWLEDGE_KEY, JSON.stringify(knowledge)), [knowledge]);
  useEffect(() => localStorage.setItem('nexus-workspace-selected-v1', JSON.stringify(selectedProjectId)), [selectedProjectId]);

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? null;
  const effectiveApiUrl = apiUrl.trim().replace(/\/+$/, '');
  const apiConfigured = effectiveApiUrl.length > 0;

  const updateProject = (id: string, changes: Partial<Project>) => {
    setProjects((current) => current.map((project) =>
      project.id === id ? { ...project, ...changes, updatedAt: new Date().toISOString() } : project
    ));
  };

  const createProject = (kind: ProjectKind, name: string, description: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const now = new Date().toISOString();
    const project: Project = {
      id: makeId(),
      name: cleanName,
      kind,
      description: description.trim(),
      createdAt: now,
      updatedAt: now,
    };
    setProjects((current) => [project, ...current]);
    setSelectedProjectId(project.id);
    return project;
  };

  const saveNewProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createProject(projectKind, projectName, projectDescription);
    setProjectName('');
    setProjectDescription('');
  };

  const openProject = (project: Project) => {
    setSelectedProjectId(project.id);
    if (project.kind === 'Website') {
      setWebsiteName(project.name);
      setWebsiteGoal(project.description);
      setActiveSection('Website Studio');
    } else if (project.kind === 'Mobile app') {
      setAppName(project.name);
      setAppPurpose(project.description);
      setActiveSection('App Studio');
    } else {
      setActiveSection('Projects');
    }
  };

  const deleteProject = (id: string) => {
    setProjects((current) => current.filter((project) => project.id !== id));
    if (selectedProjectId === id) setSelectedProjectId('');
  };

  const saveWebsitePlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = websiteName.trim() || 'Untitled website';
    const description = [
      websiteGoal.trim() ? 'Goal: ' + websiteGoal.trim() : '',
      websiteAudience.trim() ? 'Audience: ' + websiteAudience.trim() : '',
      'Pages: ' + websitePages.trim(),
      'Style: ' + websiteStyle,
    ].filter(Boolean).join(' • ');
    if (selectedProject && selectedProject.kind === 'Website') {
      updateProject(selectedProject.id, { name: title, description });
    } else {
      createProject('Website', title, description);
    }
    setActiveSection('Projects');
  };

  const saveAppPlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = appName.trim() || 'Untitled mobile app';
    const description = [
      'Platform: ' + appPlatform,
      appPurpose.trim() ? 'Purpose: ' + appPurpose.trim() : '',
      'Screens: ' + appScreens.trim(),
    ].filter(Boolean).join(' • ');
    if (selectedProject && selectedProject.kind === 'Mobile app') {
      updateProject(selectedProject.id, { name: title, description });
    } else {
      createProject('Mobile app', title, description);
    }
    setActiveSection('Projects');
  };

  const addKnowledge = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const item: KnowledgeItem = {
      id: makeId(),
      title: noteTitle.trim(),
      content: noteContent.trim(),
      category: noteCategory,
      createdAt: new Date().toISOString(),
    };
    setKnowledge((current) => [item, ...current]);
    setNoteTitle('');
    setNoteContent('');
  };

  const deleteKnowledge = (id: string) => setKnowledge((current) => current.filter((item) => item.id !== id));

  const sendMessage = async () => {
    const clean = prompt.trim();
    if (!clean || isSending) return;
    const userMessage: ChatMessage = { role: 'user', text: clean };
    const history = [...messages, userMessage].slice(-12).map(({ role, text }) => ({ role, content: text }));
    setMessages((current) => [...current, userMessage]);
    setPrompt('');
    setActiveSection('Assistant');
    setConnectionError('');
    if (!apiConfigured) {
      setConnectionError('The AI server URL is not set yet. You can still use Projects, the Studio planners and Knowledge while the connection is being fixed.');
      return;
    }
    setIsSending(true);
    try {
      const response = await fetch(effectiveApiUrl + '/chat', {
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

  const testHealth = async () => {
    if (!effectiveApiUrl) {
      setHealthStatus('error');
      setHealthMessage('Add a Worker URL first.');
      return;
    }
    setHealthStatus('checking');
    setHealthMessage('Checking the Worker health endpoint...');
    try {
      const response = await fetch(effectiveApiUrl + '/health', { method: 'GET', cache: 'no-store' });
      if (!response.ok) throw new Error('The server returned HTTP ' + response.status + '.');
      const data = await response.json() as { ok?: boolean; service?: string; model?: string };
      if (!data.ok) throw new Error('The Worker responded, but its health check was not successful.');
      setHealthStatus('ok');
      setHealthMessage((data.service || 'NEXUS AI API') + ' is responding. Model: ' + (data.model || 'not reported') + '.');
    } catch (error) {
      setHealthStatus('error');
      setHealthMessage(error instanceof Error ? error.message : 'Could not reach the Worker. Check the URL and DNS.');
    }
  };

  const saveApiUrl = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = apiUrl.trim().replace(/\/+$/, '');
    setApiUrl(clean);
    localStorage.setItem(API_OVERRIDE_KEY, clean);
    setHealthStatus('idle');
    setHealthMessage('Worker URL saved in this browser.');
  };

  const exportWorkspace = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      projects,
      knowledge,
      note: 'This export contains locally saved NEXUS workspace data. It does not include chat history or account credentials.',
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nexus-workspace-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const chooseSuggestion = (value: string) => {
    setPrompt(value);
    document.querySelector<HTMLTextAreaElement>('.prompt-input')?.focus();
  };

  const changeSection = (section: Section) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const pageTitle = activeSection === 'Assistant' ? 'AI Workspace' : activeSection;
  const filteredKnowledge = useMemo(() => {
    const query = knowledgeSearch.trim().toLowerCase();
    return knowledge.filter((item) =>
      !query || (item.title + ' ' + item.content + ' ' + item.category).toLowerCase().includes(query)
    );
  }, [knowledge, knowledgeSearch]);

  return (
    <div className="app-shell">
      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={'sidebar' + (mobileMenuOpen ? ' sidebar-open' : '')}>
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
            <button key={label} className={'nav-item' + (activeSection === label ? ' active' : '')} onClick={() => changeSection(label)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Projects' && projects.length > 0 && <span className="nav-count">{projects.length}</span>}
              {label === 'Knowledge' && <span className="nav-count">{knowledge.length}</span>}
            </button>
          ))}
        </nav>
        <div className="nav-label projects-label">RECENT PROJECTS <button aria-label="Add project" onClick={() => changeSection('Projects')}><Plus size={14} /></button></div>
        <div className="recent-projects">
          {projects.length === 0 ? (
            <span className="recent-empty">Your projects will appear here</span>
          ) : projects.slice(0, 4).map((project) => (
            <button className="recent-project" key={project.id} onClick={() => openProject(project)}>
              <span className="project-dot blue" />{project.name}
            </button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-top"><span>WORKSPACE STATUS</span><Activity size={14} /></div>
            <div className="usage-title">{apiConfigured ? 'Worker URL saved' : 'Backend not configured'}</div>
            <div className="usage-bar"><span style={{ width: apiConfigured ? '35%' : '8%' }} /></div>
            <div className="usage-caption">{apiConfigured ? 'Free AI endpoint set · connection unverified' : 'Local workspace features are ready'}</div>
          </div>
          <button className="profile-row" onClick={() => changeSection('Settings')}>
            <div className="avatar">N</div>
            <div className="profile-text"><strong>Local workspace</strong><span>Saved in this browser</span></div>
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
            <div className="preview-pill"><span className={apiConfigured ? 'status-dot status-dot-warning' : 'status-dot status-dot-warning'} /> {apiConfigured ? 'Worker URL saved' : 'AI connection pending'}</div>
          </div>
        </header>

        {showInfo && (
          <div className="info-banner">
            <div><strong>NEXUS AI workspace</strong><p>Projects and notes are saved in this browser. AI messages use the Cloudflare Worker only when it can be reached. Free-tier requests stop when the allowance is exhausted.</p></div>
            <button className="icon-button" aria-label="Dismiss information" onClick={() => setShowInfo(false)}><X size={17} /></button>
          </div>
        )}

        {activeSection === 'Assistant' && (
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
                  <textarea className="prompt-input" rows={2} placeholder="Ask NEXUS to help you build something..." value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }}
                    aria-label="Message NEXUS AI" />
                  <div className="prompt-actions">
                    <div className="prompt-tools"><span className="tool-button tool-disabled"><Zap size={15} /><span>{apiConfigured ? 'Gemma 4 · Free' : 'AI connection pending'}</span></span><span className="tool-separator" /><span className="model-label">Project-aware chat · planned</span></div>
                    <button className="send-button" onClick={sendMessage} disabled={!prompt.trim() || isSending} aria-label="Send message"><ArrowUp size={18} /></button>
                  </div>
                </div>
                <div className="suggestion-heading"><span>GET STARTED</span><span className="suggestion-hint">Choose a starting point</span></div>
                <div className="suggestion-grid">
                  {suggestions.map(({ icon: Icon, title, detail, prompt: suggestedPrompt }) => (
                    <button className="suggestion-card" key={title} onClick={() => chooseSuggestion(suggestedPrompt)}>
                      <div className="suggestion-icon"><Icon size={18} /></div>
                      <div className="suggestion-copy"><strong>{title}</strong><span>{detail}</span></div><ArrowUp size={15} className="suggestion-arrow" />
                    </button>
                  ))}
                </div>
                <div className="capability-note"><ShieldCheck size={15} /><span>Local project tools are ready. Connected AI actions will be added after server setup.</span></div>
              </>
            ) : (
              <div className="conversation-panel">
                <div className="conversation-head"><span>NEW CONVERSATION</span><button className="text-button" onClick={() => { setMessages([]); setConnectionError(''); }}>Clear chat</button></div>
                <div className="messages-list">
                  {messages.map((message, index) => (
                    <div className={'message-row ' + message.role} key={message.role + '-' + index}>
                      <div className={'message-avatar' + (message.role === 'assistant' ? ' ai-avatar' : '')}>{message.role === 'assistant' ? <Sparkles size={15} /> : 'Y'}</div>
                      <div className="message-body"><span className="message-author">{message.role === 'assistant' ? 'NEXUS AI' : 'YOU'}</span><p>{message.text}</p></div>
                    </div>
                  ))}
                  {isSending && <div className="message-row assistant" aria-live="polite"><div className="message-avatar ai-avatar"><Sparkles size={15} /></div><div className="message-body"><span className="message-author">NEXUS AI · THINKING</span><p>Working through your request...</p></div></div>}
                  {connectionError && <div className="connection-error" role="alert">{connectionError}</div>}
                </div>
                <div className="conversation-compose">
                  <textarea className="prompt-input compact-input" rows={2} placeholder="Write another message..." value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} />
                  <button className="send-button" onClick={sendMessage} disabled={!prompt.trim() || isSending} aria-label="Send message"><ArrowUp size={18} /></button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeSection === 'Projects' && (
          <section className="feature-page">
            <div className="page-heading"><div><div className="section-kicker">YOUR WORKSPACE</div><h1>Your projects</h1><p>Create projects and keep their plans together on this device.</p></div><div className="heading-count">{projects.length} saved</div></div>
            <div className="feature-card">
              <div className="card-heading"><div className="card-icon"><Plus size={17} /></div><div><h2>Create a project</h2><p>Start with a name and a simple description.</p></div></div>
              <form className="editor-form" onSubmit={saveNewProject}>
                <label>Project name<input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="Example: My portfolio website" required maxLength={80} /></label>
                <div className="form-row">
                  <label>Project type<select value={projectKind} onChange={(event) => setProjectKind(event.target.value as ProjectKind)}><option>General</option><option>Website</option><option>Mobile app</option></select></label>
                  <label>Short description<input value={projectDescription} onChange={(event) => setProjectDescription(event.target.value)} placeholder="What are you making?" maxLength={180} /></label>
                </div>
                <div className="form-actions"><span className="helper-text">Saved privately in this browser.</span><button className="primary-button" type="submit"><Plus size={15} /> Create project</button></div>
              </form>
            </div>
            <div className="list-heading"><h2>All projects</h2><span>{projects.length} total</span></div>
            {projects.length === 0 ? <EmptyState icon={<FolderKanban size={22} />} title="No projects yet" text="Create your first project above. It will appear here automatically." /> : (
              <div className="project-grid">
                {projects.map((project) => (
                  <article className={'project-card' + (project.id === selectedProjectId ? ' selected' : '')} key={project.id}>
                    <div className="project-card-top"><span className="project-type"><Layers3 size={13} />{project.kind}</span><button className="icon-button danger-hover" aria-label={'Delete ' + project.name} onClick={() => { if (window.confirm('Delete this project from this browser?')) deleteProject(project.id); }}><Trash2 size={15} /></button></div>
                    <h3>{project.name}</h3><p>{project.description || 'No description added yet.'}</p>
                    <div className="project-card-bottom"><span>Updated {dateLabel(project.updatedAt)}</span><button className="text-button" onClick={() => openProject(project)}>Open <ChevronRight size={14} /></button></div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === 'Website Studio' && (
          <section className="feature-page">
            <div className="page-heading"><div><div className="section-kicker">WEBSITE STUDIO</div><h1>Plan your website</h1><p>Describe what you want to make and save a clear website brief.</p></div><span className="planned-tag">Planning mode</span></div>
            <div className="studio-layout">
              <form className="feature-card studio-form" onSubmit={saveWebsitePlan}>
                <div className="card-heading"><div className="card-icon"><Code2 size={17} /></div><div><h2>Website brief</h2><p>Fill in the basic details for your site.</p></div></div>
                <label>Website name<input value={websiteName} onChange={(event) => setWebsiteName(event.target.value)} placeholder="Example: My gaming community" required maxLength={80} /></label>
                <label>Who is it for?<input value={websiteAudience} onChange={(event) => setWebsiteAudience(event.target.value)} placeholder="Fans, customers, students..." maxLength={120} /></label>
                <label>What should it do?<textarea rows={3} value={websiteGoal} onChange={(event) => setWebsiteGoal(event.target.value)} placeholder="Explain the main purpose of your website." maxLength={500} /></label>
                <label>Pages you need<input value={websitePages} onChange={(event) => setWebsitePages(event.target.value)} placeholder="Home, About, Contact" maxLength={180} /></label>
                <label>Visual style<select value={websiteStyle} onChange={(event) => setWebsiteStyle(event.target.value)}><option>Modern and minimal</option><option>Dark and futuristic</option><option>Bright and playful</option><option>Professional and simple</option><option>Bold and colourful</option></select></label>
                <div className="form-actions"><span className="helper-text">This saves a plan, not a live website.</span><button className="primary-button" type="submit"><Check size={15} /> Save website plan</button></div>
              </form>
              <div className="preview-column">
                <div className="preview-window">
                  <div className="preview-window-bar"><span /><span /><span /><small>LIVE CONCEPT PREVIEW</small></div>
                  <div className="mock-site">
                    <div className="mock-nav"><strong>{websiteName.trim() || 'Your website'}</strong><span>Home　 About　 Contact</span></div>
                    <div className="mock-hero"><span className="mock-eyebrow">WELCOME</span><h2>{websiteName.trim() || 'Your next big idea'}</h2><p>{websiteGoal.trim() || 'A simple preview of how your website could be introduced to visitors.'}</p><span className="mock-cta">Get started</span></div>
                    <div className="mock-blocks"><div /><div /><div /></div>
                  </div>
                </div>
                <div className="tip-card"><Sparkles size={16} /><div><strong>Next stage</strong><p>When an AI builder and code workspace are connected, this brief can be used to generate real website files and a preview.</p></div></div>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'App Studio' && (
          <section className="feature-page">
            <div className="page-heading"><div><div className="section-kicker">APP STUDIO</div><h1>Plan your mobile app</h1><p>Map out the purpose, platform and main screens before building.</p></div><span className="planned-tag">Planning mode</span></div>
            <div className="studio-layout">
              <form className="feature-card studio-form" onSubmit={saveAppPlan}>
                <div className="card-heading"><div className="card-icon"><Smartphone size={17} /></div><div><h2>App brief</h2><p>Set out what the mobile app should include.</p></div></div>
                <label>App name<input value={appName} onChange={(event) => setAppName(event.target.value)} placeholder="Example: Study Buddy" required maxLength={80} /></label>
                <label>Target platform<select value={appPlatform} onChange={(event) => setAppPlatform(event.target.value)}><option>Android and iOS</option><option>Android only</option><option>iOS only</option></select></label>
                <label>What is the app for?<textarea rows={4} value={appPurpose} onChange={(event) => setAppPurpose(event.target.value)} placeholder="Describe the problem it solves and who will use it." maxLength={600} /></label>
                <label>Main screens<input value={appScreens} onChange={(event) => setAppScreens(event.target.value)} placeholder="Home, Sign in, Profile" maxLength={220} /></label>
                <div className="form-actions"><span className="helper-text">This saves a plan, not an APK or IPA.</span><button className="primary-button" type="submit"><Check size={15} /> Save app plan</button></div>
              </form>
              <div className="preview-column">
                <div className="phone-preview-wrap">
                  <div className="phone-frame"><div className="phone-speaker" /><div className="phone-screen"><div className="phone-status">9:41 <span>● ● ●</span></div><div className="phone-app-title">{appName.trim() || 'Your app'}</div><div className="phone-greeting">Welcome back</div><div className="phone-placeholder-card" /><div className="phone-placeholder-row"><span /><span /></div><div className="phone-bottom-nav"><i /><i /><i /><i /></div></div></div>
                  <div className="phone-caption">Example screen layout</div>
                </div>
                <div className="tip-card"><Smartphone size={16} /><div><strong>Build stage not connected</strong><p>Creating installable APK and IPA files needs a separate mobile build system. This planner does not create install files yet.</p></div></div>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'Knowledge' && (
          <section className="feature-page">
            <div className="page-heading"><div><div className="section-kicker">KNOWLEDGE LIBRARY</div><h1>Keep useful information</h1><p>Save notes and project details so you can find them again.</p></div><div className="heading-count">{knowledge.length} saved</div></div>
            <div className="knowledge-layout">
              <form className="feature-card knowledge-form" onSubmit={addKnowledge}>
                <div className="card-heading"><div className="card-icon"><Plus size={17} /></div><div><h2>Add a knowledge note</h2><p>Save a useful idea, instruction or reference.</p></div></div>
                <label>Title<input value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} placeholder="Give your note a title" required maxLength={100} /></label>
                <label>Category<select value={noteCategory} onChange={(event) => setNoteCategory(event.target.value)}><option>General</option><option>Project notes</option><option>Research</option><option>Instructions</option><option>Code snippets</option></select></label>
                <label>Note<textarea rows={6} value={noteContent} onChange={(event) => setNoteContent(event.target.value)} placeholder="Write the information you want to remember..." required maxLength={5000} /></label>
                <div className="form-actions"><span className="helper-text">Stored on this device only.</span><button className="primary-button" type="submit"><Plus size={15} /> Save note</button></div>
              </form>
              <div className="knowledge-list-area">
                <div className="knowledge-search"><Search size={16} /><input value={knowledgeSearch} onChange={(event) => setKnowledgeSearch(event.target.value)} placeholder="Search your notes..." /></div>
                {filteredKnowledge.length === 0 ? <EmptyState icon={<Boxes size={22} />} title={knowledge.length ? 'No matching notes' : 'Your library is empty'} text={knowledge.length ? 'Try another search.' : 'Add your first note using the form.'} /> : (
                  <div className="knowledge-list">
                    {filteredKnowledge.map((item) => (
                      <article className="knowledge-item" key={item.id}>
                        <div className="knowledge-item-top"><span className="knowledge-category">{item.category}</span><button className="icon-button danger-hover" aria-label={'Delete ' + item.title} onClick={() => { if (window.confirm('Delete this note?')) deleteKnowledge(item.id); }}><Trash2 size={14} /></button></div>
                        <h3>{item.title}</h3><p>{item.content}</p><span className="knowledge-date">Saved {dateLabel(item.createdAt)}</span>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {activeSection === 'Settings' && (
          <section className="feature-page settings-page">
            <div className="page-heading"><div><div className="section-kicker">WORKSPACE SETTINGS</div><h1>Settings</h1><p>Manage this browser's workspace and the future AI connection.</p></div></div>
            <div className="settings-grid">
              <div className="feature-card">
                <div className="card-heading"><div className="card-icon"><Zap size={17} /></div><div><h2>Free AI connection</h2><p>Set the Cloudflare Worker address used by the chat.</p></div></div>
                <form className="editor-form" onSubmit={saveApiUrl}>
                  <label>Worker URL<input value={apiUrl} onChange={(event) => setApiUrl(event.target.value)} placeholder="https://your-worker.your-subdomain.workers.dev" type="url" /></label>
                  <div className="form-actions"><span className="helper-text">No API key is stored here.</span><button className="primary-button" type="submit"><Check size={15} /> Save URL</button></div>
                </form>
                <div className="health-row"><div className={'health-indicator ' + healthStatus}>{healthStatus === 'ok' ? 'Connected' : healthStatus === 'checking' ? 'Checking' : healthStatus === 'error' ? 'Not connected' : 'Not tested'}</div><button className="secondary-button" onClick={testHealth} disabled={healthStatus === 'checking'}>{healthStatus === 'checking' ? 'Testing...' : 'Test connection'}</button></div>
                {healthMessage && <p className={'health-message ' + healthStatus}>{healthMessage}</p>}
                <p className="settings-footnote">The AI chat needs a working Worker URL and a successful server response. Keep the Cloudflare account on its Free plan; do not enable paid services for this project.</p>
              </div>
              <div className="feature-card">
                <div className="card-heading"><div className="card-icon"><Download size={17} /></div><div><h2>Workspace backup</h2><p>Export your locally saved projects and notes.</p></div></div>
                <div className="backup-stats"><div><strong>{projects.length}</strong><span>Projects</span></div><div><strong>{knowledge.length}</strong><span>Knowledge notes</span></div></div>
                <button className="secondary-button full-button" onClick={exportWorkspace}><Download size={15} /> Download workspace backup</button>
                <p className="settings-footnote">The backup is a JSON file. Chat messages and credentials are not included.</p>
              </div>
              <div className="feature-card">
                <div className="card-heading"><div className="card-icon"><ShieldCheck size={17} /></div><div><h2>Privacy and capabilities</h2><p>What works now and what is still planned.</p></div></div>
                <div className="capability-list"><div><Check size={15} /><span>Projects saved in this browser</span><b>Ready</b></div><div><Check size={15} /><span>Website and app planning</span><b>Ready</b></div><div><Check size={15} /><span>Knowledge notes and backup</span><b>Ready</b></div><div><Activity size={15} /><span>AI chat and model responses</span><b>Needs server</b></div><div><Activity size={15} /><span>Real website builds and APK/IPA exports</span><b>Not connected</b></div></div>
              </div>
            </div>
          </section>
        )}

        <footer className="main-footer"><span><span className="footer-dot" /> NEXUS AI is in early development</span><span>Built for ideas that go further <span className="footer-star">✳</span></span></footer>
      </main>

      <aside className="context-panel">
        <div className="context-header"><span>PROJECT CONTEXT</span><button className="icon-button" aria-label="Project options" onClick={() => changeSection('Projects')}><MoreHorizontal size={18} /></button></div>
        {selectedProject ? (
          <div className="active-project-panel">
            <div className="active-project-icon"><FolderKanban size={20} /></div>
            <span className="project-type">{selectedProject.kind}</span>
            <strong>{selectedProject.name}</strong>
            <p>{selectedProject.description || 'No description added yet.'}</p>
            <button className="outline-button" onClick={() => openProject(selectedProject)}>Open project <ChevronRight size={14} /></button>
          </div>
        ) : (
          <div className="context-empty">
            <div className="context-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-core"><Bot size={22} /></div></div>
            <strong>No active project</strong><p>Select a project to see its details here, or create a new one.</p>
            <button className="outline-button" onClick={() => changeSection('Projects')}><Plus size={15} /> Create project</button>
          </div>
        )}
        <div className="context-section">
          <div className="context-title">WORKSPACE TOOLS <span>3 / 5</span></div>
          <div className="tool-status"><span><FolderKanban size={15} />Local projects</span><span className="tool-on">Ready</span></div>
          <div className="tool-status"><span><Code2 size={15} />Website planner</span><span className="tool-on">Ready</span></div>
          <div className="tool-status"><span><Smartphone size={15} />App planner</span><span className="tool-on">Ready</span></div>
          <div className="tool-status"><span><Globe2 size={15} />Web research</span><span className="tool-off">Not connected</span></div>
          <div className="tool-status"><span><Activity size={15} />AI server</span><span className="tool-off">Unverified</span></div>
        </div>
        <div className="security-note"><ShieldCheck size={16} /><div><strong>Your data stays local</strong><span>Projects and notes are stored in this browser until you export them.</span></div></div>
      </aside>
    </div>
  );
}

function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="empty-state"><div className="empty-state-icon">{icon}</div><strong>{title}</strong><p>{text}</p></div>;
}

export default App;
