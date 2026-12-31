import { useEffect, useState, useCallback, useRef } from "react";
import { Map, X } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import ChatArea from "./components/ChatArea.jsx";
import InputBar from "./components/InputBar.jsx";
import EmptyState from "./components/EmptyState.jsx";
import InterviewPrep from "./components/InterviewPrep.jsx";
import LiveInterview from "./components/LiveInterview.jsx";
import AuthScreen from "./components/AuthScreen.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import PracticeChoice from "./components/PracticeChoice.jsx";
import QuickPractice from "./components/QuickPractice.jsx";
import OnboardingWizard from "./components/OnboardingWizard.jsx";
import Roadmap from "./components/Roadmap.jsx";
import TestCenter from "./components/TestCenter.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import * as api from "./api/client.js";
import logo from "./assets/logo.png";

function SplashScreen() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-base-950 bg-aurora">
      <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-glow animate-floatSlow">
        <img src={logo} alt="LevelUp" className="w-full h-full object-contain" />
      </div>
    </div>
  );
}

function GenerateRoadmapPrompt({ onGenerate, generating, error }) {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="w-14 h-14 rounded-2xl bg-brand-gradient shadow-glow mx-auto mb-5 flex items-center justify-center">
          <Map className="w-6 h-6 text-white" strokeWidth={2.25} />
        </div>
        <h2 className="font-display font-bold text-lg mb-2">
          Your roadmap isn't generated yet
        </h2>
        <p className="text-sm text-ink-500 mb-5 leading-relaxed">
          We have your prep details saved — generate your personalized
          roadmap whenever you're ready.
        </p>
        {error && (
          <div className="bg-signal-rose/10 border border-signal-rose/30 text-signal-rose text-sm rounded-xl px-4 py-3 mb-4 text-left">
            {error}
          </div>
        )}
        <button
          onClick={onGenerate}
          disabled={generating}
          className="rounded-xl bg-brand-gradient hover:opacity-90 shadow-glow-sm disabled:opacity-50 transition-opacity px-5 py-2.5 text-sm font-semibold text-white"
        >
          {generating ? "Generating…" : "Generate my roadmap →"}
        </button>
      </div>
    </div>
  );
}

const RESUMABLE_VIEWS = ["roadmap", "test", "interview", "live", "chat"];

// `agentOnly` is for someone who hasn't built a roadmap yet but chose "Update
// your resume" on the start screen: they get just the Inbuilt Agentic AI
// chat (the other tabs need a profile), with a Back button to the start
// screen. Their screen isn't saved as a "last location", so building a
// roadmap later doesn't land them back in the chat.
function MainApp({ agentOnly = false, onExitAgent, onHome, initialView }) {
  const { user, setUser, logout } = useAuth();
  const [editingProfile, setEditingProfile] = useState(false);
  const [view, setView] = useState(() => {
    if (agentOnly) return "chat";
    if (initialView) return initialView;
    const savedView = user?.lastLocation?.view;
    return RESUMABLE_VIEWS.includes(savedView) ? savedView : "roadmap";
  }); // "roadmap" | "test" | "interview" | "live" | "chat"
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth >= 768
  );
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [model, setModel] = useState("openrouter/free");
  const [models, setModels] = useState([{ id: "openrouter/free", name: "Free (auto-routed)" }]);
  const [streamingText, setStreamingText] = useState(null);
  const [streamingModel, setStreamingModel] = useState(null);
  const [error, setError] = useState(null);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState(null);
  const [testPreselectCompany, setTestPreselectCompany] = useState(null);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;
  const restoredChat = useRef(false);
  const skipFirstPersist = useRef(true);

  useEffect(() => {
    api.fetchModels().then(setModels).catch(() => {});
    api.fetchConversations().then(setConversations).catch((e) => setError(e.message));
  }, []);

  // If the user was last mid-conversation, reopen that exact chat once the
  // conversation list has loaded. This runs automatically on load — the
  // user didn't click anything — so if the saved chat no longer exists
  // (e.g. it predates a server-side data migration) we quietly fall back
  // to a new chat instead of surfacing a scary, persistent error banner
  // for something the user never asked for.
  useEffect(() => {
    if (restoredChat.current) return;
    if (view !== "chat") return;
    if (conversations.length === 0) return;
    restoredChat.current = true;
    const savedId = user?.lastLocation?.activeId;
    if (savedId && conversations.some((c) => c.id === savedId)) {
      loadConversation(savedId);
    }
    // No matching saved chat (never had one, or it's gone) — just stay on
    // the default "new chat" screen rather than erroring.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, view, user]);

  // Persist the current screen (and active chat, if any) so the next
  // sign-in can drop the user back exactly where they left off.
  useEffect(() => {
    if (skipFirstPersist.current) {
      skipFirstPersist.current = false;
      return;
    }
    if (agentOnly) return;
    api
      .updateLocation({ view, activeId: view === "chat" ? activeId : null })
      .catch(() => {});
  }, [view, activeId]);

  const closeSidebarOnMobile = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

  const loadConversation = useCallback(
    async (id) => {
      setError(null);
      try {
        const convo = await api.fetchConversation(id);
        setActiveId(id);
        setMessages(convo.messages);
        setModel(convo.model);
        setView("chat");
        closeSidebarOnMobile();
      } catch (e) {
        setError(e.message);
      }
    },
    [closeSidebarOnMobile]
  );

  const refreshList = useCallback(async () => {
    const list = await api.fetchConversations();
    setConversations(list);
    return list;
  }, []);

  const handleNewChat = useCallback(async () => {
    setError(null);
    try {
      const convo = await api.createConversation(model);
      await refreshList();
      setActiveId(convo.id);
      setMessages([]);
      setView("chat");
      closeSidebarOnMobile();
    } catch (e) {
      setError(e.message);
    }
  }, [model, refreshList, closeSidebarOnMobile]);

  const handleDelete = useCallback(
    async (id) => {
      await api.deleteConversation(id).catch((e) => setError(e.message));
      await refreshList();
      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
    },
    [activeId, refreshList]
  );

  const handleRename = useCallback(
    async (id, title) => {
      await api.renameConversation(id, title).catch((e) => setError(e.message));
      refreshList();
    },
    [refreshList]
  );

  const handleSend = useCallback(
    async (content) => {
      setError(null);
      let conversationId = activeId;

      if (!conversationId) {
        try {
          const convo = await api.createConversation(model);
          conversationId = convo.id;
          setActiveId(conversationId);
          await refreshList();
        } catch (e) {
          setError(e.message);
          return;
        }
      }

      setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: "user", content }]);
      setStreamingText("");
      setStreamingModel(model);

      try {
        await api.sendMessageStream(
          { conversationId, content, model },
          {
            onToken: (text) => setStreamingText((prev) => (prev ?? "") + text),
            onDone: async (message) => {
              // Re-sync from the server so the optimistic "local-…" user
              // message gets its real id (needed to edit it later). If
              // that fetch fails, fall back to appending the reply.
              try {
                const convo = await api.fetchConversation(conversationId);
                setMessages(convo.messages);
              } catch {
                setMessages((prev) => [...prev, message]);
              }
              setStreamingText(null);
              setStreamingModel(null);
              refreshList();
            },
            onError: (msg) => {
              setError(msg);
              setStreamingText(null);
              setStreamingModel(null);
            },
          }
        );
      } catch (e) {
        setError(e.message);
        setStreamingText(null);
        setStreamingModel(null);
      }
    },
    [activeId, model, refreshList]
  );

  // Edit a previously sent message: drop it and everything after it (both
  // on the server and locally), then resend the edited text as a fresh
  // message — same flow as a normal send from there.
  const handleEditMessage = useCallback(
    async (messageId, newContent) => {
      if (!activeId) return;
      setError(null);
      try {
        await api.truncateConversation(activeId, messageId);
      } catch (e) {
        setError(e.message);
        return;
      }
      setMessages((prev) => {
        const idx = prev.findIndex((m) => m.id === messageId);
        return idx === -1 ? prev : prev.slice(0, idx);
      });
      handleSend(newContent);
    },
    [activeId, handleSend]
  );

  const handleGenerateRoadmap = useCallback(async () => {
    setGeneratingRoadmap(true);
    setRoadmapError(null);
    try {
      const { roadmap } = await api.generateRoadmap();
      setUser((u) => ({ ...u, roadmap }));
    } catch (e) {
      setRoadmapError(e.message);
    } finally {
      setGeneratingRoadmap(false);
    }
  }, [setUser]);

  const goTest = useCallback((company) => {
    setTestPreselectCompany(company || null);
    setView("test");
  }, []);

  if (editingProfile) {
    return (
      <OnboardingWizard
        initialProfile={user.profile}
        onCancel={() => setEditingProfile(false)}
        onDone={() => {
          setEditingProfile(false);
          setView("roadmap");
        }}
      />
    );
  }

  const titleByView = {
    roadmap: "Your Roadmap",
    interview: "Question Bank",
    live: "Live Interview",
    test: "Test Center",
  };

  return (
    <div className="h-screen w-screen flex bg-base-950 selection:bg-accent/30 selection:text-white">
      <Sidebar
        open={sidebarOpen}
        conversations={conversations}
        activeId={activeId}
        onSelect={loadConversation}
        onNewChat={handleNewChat}
        onDelete={handleDelete}
        onRename={handleRename}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={
            titleByView[view] ||
            activeConversation?.title ||
            (agentOnly ? "Update your resume" : "LevelUp")
          }
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          models={models}
          model={model}
          onModelChange={setModel}
          showModelSelector={false}
          view={view}
          onViewChange={
            agentOnly
              ? undefined
              : (v) => {
                  setError(null);
                  setView(v);
                }
          }
          onHome={agentOnly ? onExitAgent : onHome}
        />

        {error && view === "chat" && (
          <div className="flex items-center justify-between gap-3 bg-signal-rose/10 border-b border-signal-rose/30 text-signal-rose text-sm px-4 py-2">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="shrink-0 text-signal-rose/70 hover:text-signal-rose"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        )}

        {view === "roadmap" ? (
          user.roadmap ? (
            <Roadmap
              roadmap={user.roadmap}
              onRoadmapChange={(roadmap) => setUser((u) => ({ ...u, roadmap }))}
              onGoTest={goTest}
              onEditProfile={() => setEditingProfile(true)}
            />
          ) : (
            <GenerateRoadmapPrompt
              onGenerate={handleGenerateRoadmap}
              generating={generatingRoadmap}
              error={roadmapError}
            />
          )
        ) : view === "test" ? (
          <TestCenter
            user={user}
            preselectedCompany={testPreselectCompany}
            onConsumePreselect={() => setTestPreselectCompany(null)}
            onGoRoadmap={() => setView("roadmap")}
          />
        ) : view === "interview" ? (
          <InterviewPrep
            models={models}
            model={model}
            onModelChange={setModel}
            onGoLive={() => setView("live")}
          />
        ) : view === "live" ? (
          <LiveInterview models={models} model={model} onModelChange={setModel} />
        ) : activeId ? (
          <>
            <ChatArea
              messages={messages}
              streamingText={streamingText}
              streamingModel={streamingModel}
              onEditMessage={handleEditMessage}
            />
            <InputBar onSend={handleSend} disabled={streamingText !== null} />
          </>
        ) : (
          <>
            <EmptyState onNewChat={handleNewChat} />
            <InputBar
              onSend={handleSend}
              disabled={streamingText !== null}
              placeholder="Message to start a new chat..."
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const { user, checkingSession } = useAuth();
  const [entryChoice, setEntryChoice] = useState(null); // null | "quick" | "roadmap" | "agent"
  const [showAdmin, setShowAdmin] = useState(false);
  // For people who already have a roadmap: null = start where they left off,
  // "home" = the start screen, anything else = the section picked there.
  const [section, setSection] = useState(null);

  // The next person to sign in starts fresh.
  useEffect(() => {
    if (!user) {
      setSection(null);
      setEntryChoice(null);
    }
  }, [user]);

  // Admin is a separate, non-candidate view gated by a shared secret (not
  // the regular login-code/password auth) — see components/AdminPanel.jsx.
  if (showAdmin) {
    return <AdminPanel onExit={() => setShowAdmin(false)} />;
  }

  if (checkingSession) return <SplashScreen />;
  if (!user) return <AuthScreen onAdminLogin={() => setShowAdmin(true)} />;

  if (!user.profile) {
    if (entryChoice === "agent") {
      return <MainApp agentOnly onExitAgent={() => setEntryChoice(null)} />;
    }
    if (entryChoice === "quick") {
      return (
        <QuickPractice
          onBuildRoadmap={() => setEntryChoice("roadmap")}
          onOpenAgent={() => setEntryChoice("agent")}
          onBack={() => setEntryChoice(null)}
        />
      );
    }
    if (entryChoice === "roadmap") {
      // OnboardingWizard updates the shared auth user via context as soon as
      // it saves the profile + roadmap, so App re-renders into MainApp
      // automatically — no reload needed.
      return (
        <OnboardingWizard
          onDone={() => {}}
          onCancel={() => setEntryChoice(null)}
          onOpenAgent={() => setEntryChoice("agent")}
        />
      );
    }
    return (
      <PracticeChoice
        onQuickPractice={() => setEntryChoice("quick")}
        onBuildRoadmap={() => setEntryChoice("roadmap")}
        onOpenAgent={() => setEntryChoice("agent")}
      />
    );
  }
  const goHome = () => setSection("home");
  if (section === "home") {
    return (
      <PracticeChoice
        onQuickPractice={() => setSection("quick")}
        onBuildRoadmap={() => setSection("roadmap")}
        onOpenAgent={() => setSection("chat")}
      />
    );
  }
  if (section === "quick") {
    return (
      <QuickPractice
        onBuildRoadmap={() => setSection("roadmap")}
        onOpenAgent={() => setSection("chat")}
        onBack={goHome}
      />
    );
  }
  return <MainApp onHome={goHome} initialView={section} />;
} 