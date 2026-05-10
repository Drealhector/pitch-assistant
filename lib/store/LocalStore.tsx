"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type Voice = {
  id: string;
  name: string;
  source: "cloned" | "library";
  descriptor?: string;
  previewUrl?: string;
  externalId?: string;
  createdAt: number;
};

export type Video = {
  id: string;
  name: string;
  source: "cloned" | "template";
  descriptor?: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  externalId?: string;
  voiceId?: string;
  createdAt: number;
};

export type Material = {
  id: string;
  sessionId: string;
  kind: "file" | "voicenote" | "text";
  name: string;
  mimeType?: string;
  content?: string;
  createdAt: number;
};

export type ChatMessage = {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  materialIds?: string[];
  createdAt: number;
};

export type PitchSession = {
  id: string;
  title?: string;
  status: "intro" | "gathering" | "generating" | "ready";
  questionsAsked: number;
  generatedPitch?: string;
  voiceId?: string;
  videoId?: string;
  createdAt: number;
};

type StoreShape = {
  voices: Voice[];
  videos: Video[];
  sessions: PitchSession[];
  materials: Material[];
  messages: ChatMessage[];
};

const STORAGE_KEY = "pitch-assistant.store.v1";

const STARTER_VOICES: Voice[] = [
  {
    id: "voice_aria",
    name: "Aria",
    source: "library",
    descriptor: "Warm · Mid-pitch · Conversational",
    createdAt: Date.now() - 4_000,
  },
  {
    id: "voice_atlas",
    name: "Atlas",
    source: "library",
    descriptor: "Authoritative · Low · Steady",
    createdAt: Date.now() - 3_000,
  },
  {
    id: "voice_nova",
    name: "Nova",
    source: "library",
    descriptor: "Bright · High-pitch · Energetic",
    createdAt: Date.now() - 2_000,
  },
  {
    id: "voice_sable",
    name: "Sable",
    source: "library",
    descriptor: "Smooth · Mid-low · Cinematic",
    createdAt: Date.now() - 1_000,
  },
];

const STARTER_VIDEOS: Video[] = [
  {
    id: "video_onyx",
    name: "Onyx",
    source: "template",
    descriptor: "Boardroom · Professional studio",
    createdAt: Date.now() - 4_000,
  },
  {
    id: "video_pulse",
    name: "Pulse",
    source: "template",
    descriptor: "Demo day · Energetic stage",
    createdAt: Date.now() - 3_000,
  },
  {
    id: "video_calm",
    name: "Calm",
    source: "template",
    descriptor: "Founder story · Soft warm light",
    createdAt: Date.now() - 2_000,
  },
  {
    id: "video_lab",
    name: "Lab",
    source: "template",
    descriptor: "Technical deep-dive · Modern office",
    createdAt: Date.now() - 1_000,
  },
];

const INITIAL: StoreShape = {
  voices: STARTER_VOICES,
  videos: STARTER_VIDEOS,
  sessions: [],
  materials: [],
  messages: [],
};

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

type StoreActions = {
  addVoice: (input: Omit<Voice, "id" | "createdAt">) => Voice;
  removeVoice: (id: string) => void;
  addVideo: (input: Omit<Video, "id" | "createdAt">) => Video;
  setVideoVoice: (videoId: string, voiceId: string | undefined) => void;
  removeVideo: (id: string) => void;
  createSession: (input?: Partial<Omit<PitchSession, "id" | "createdAt">>) => PitchSession;
  setSessionStatus: (id: string, status: PitchSession["status"]) => void;
  incrementSessionQuestions: (id: string) => number;
  setSessionPitch: (id: string, pitch: string) => void;
  removeSession: (id: string) => void;
  addMaterial: (input: Omit<Material, "id" | "createdAt">) => Material;
  removeMaterial: (id: string) => void;
  appendMessage: (input: Omit<ChatMessage, "id" | "createdAt">) => ChatMessage;
  reset: () => void;
};

type Ctx = StoreShape & StoreActions & { hydrated: boolean };

const StoreContext = createContext<Ctx | null>(null);

export function LocalStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreShape>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const initRef = useRef(false);

  // Hydrate from localStorage once
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoreShape;
        setState({
          voices: parsed.voices?.length ? parsed.voices : STARTER_VOICES,
          videos: parsed.videos?.length ? parsed.videos : STARTER_VIDEOS,
          sessions: parsed.sessions ?? [],
          materials: parsed.materials ?? [],
          messages: parsed.messages ?? [],
        });
      }
    } catch (err) {
      console.warn("[LocalStore] failed to hydrate", err);
    }
    setHydrated(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("[LocalStore] failed to persist", err);
    }
  }, [state, hydrated]);

  const actions: StoreActions = useMemo(
    () => ({
      addVoice: (input) => {
        const voice: Voice = { id: uid("voice"), createdAt: Date.now(), ...input };
        setState((s) => ({ ...s, voices: [voice, ...s.voices] }));
        return voice;
      },
      removeVoice: (id) =>
        setState((s) => ({
          ...s,
          voices: s.voices.filter((v) => v.id !== id),
          videos: s.videos.map((v) =>
            v.voiceId === id ? { ...v, voiceId: undefined } : v,
          ),
        })),
      addVideo: (input) => {
        const video: Video = { id: uid("video"), createdAt: Date.now(), ...input };
        setState((s) => ({ ...s, videos: [video, ...s.videos] }));
        return video;
      },
      setVideoVoice: (videoId, voiceId) =>
        setState((s) => ({
          ...s,
          videos: s.videos.map((v) => (v.id === videoId ? { ...v, voiceId } : v)),
        })),
      removeVideo: (id) =>
        setState((s) => ({
          ...s,
          videos: s.videos.filter((v) => v.id !== id),
        })),
      createSession: (input) => {
        const session: PitchSession = {
          id: uid("sess"),
          status: "intro",
          questionsAsked: 0,
          createdAt: Date.now(),
          ...input,
        };
        setState((s) => ({ ...s, sessions: [session, ...s.sessions] }));
        return session;
      },
      setSessionStatus: (id, status) =>
        setState((s) => ({
          ...s,
          sessions: s.sessions.map((sess) =>
            sess.id === id ? { ...sess, status } : sess,
          ),
        })),
      incrementSessionQuestions: (id) => {
        let next = 0;
        setState((s) => ({
          ...s,
          sessions: s.sessions.map((sess) => {
            if (sess.id !== id) return sess;
            next = Math.min(sess.questionsAsked + 1, 10);
            return { ...sess, questionsAsked: next };
          }),
        }));
        return next;
      },
      setSessionPitch: (id, pitch) =>
        setState((s) => ({
          ...s,
          sessions: s.sessions.map((sess) =>
            sess.id === id ? { ...sess, generatedPitch: pitch, status: "ready" } : sess,
          ),
        })),
      removeSession: (id) =>
        setState((s) => ({
          ...s,
          sessions: s.sessions.filter((sess) => sess.id !== id),
          materials: s.materials.filter((m) => m.sessionId !== id),
          messages: s.messages.filter((m) => m.sessionId !== id),
        })),
      addMaterial: (input) => {
        const material: Material = {
          id: uid("mat"),
          createdAt: Date.now(),
          ...input,
        };
        setState((s) => ({ ...s, materials: [material, ...s.materials] }));
        return material;
      },
      removeMaterial: (id) =>
        setState((s) => ({
          ...s,
          materials: s.materials.filter((m) => m.id !== id),
        })),
      appendMessage: (input) => {
        const msg: ChatMessage = {
          id: uid("msg"),
          createdAt: Date.now(),
          ...input,
        };
        setState((s) => ({ ...s, messages: [...s.messages, msg] }));
        return msg;
      },
      reset: () => setState(INITIAL),
    }),
    [],
  );

  const value: Ctx = { ...state, ...actions, hydrated };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within LocalStoreProvider");
  }
  return ctx;
}

export function useVoices() {
  const store = useStore();
  return store.voices;
}

export function useVideos() {
  const store = useStore();
  return store.videos;
}

export function useSession(sessionId: string | undefined) {
  const store = useStore();
  return useMemo(
    () => (sessionId ? store.sessions.find((s) => s.id === sessionId) : undefined),
    [store.sessions, sessionId],
  );
}

export function useMaterialsForSession(sessionId: string | undefined) {
  const store = useStore();
  return useMemo(
    () =>
      sessionId
        ? store.materials.filter((m) => m.sessionId === sessionId).reverse()
        : [],
    [store.materials, sessionId],
  );
}

export function useMessagesForSession(sessionId: string | undefined) {
  const store = useStore();
  return useMemo(
    () =>
      sessionId ? store.messages.filter((m) => m.sessionId === sessionId) : [],
    [store.messages, sessionId],
  );
}

const useStoreActions = () => {
  const store = useStore();
  return useCallback(() => store, [store])();
};
export { useStoreActions };
