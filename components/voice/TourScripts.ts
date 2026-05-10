import { type TourStep } from "@/hooks/useTourGuide";

export const VOICE_TOUR: TourStep[] = [
  {
    id: "voice-welcome",
    targetSelector: '[data-tour="voice-title"]',
    message: "Welcome to the Voice Assistant.",
    subMessage:
      "I'll show you around — this is where you set the voice your AI co-presenter will use.",
    holdMs: 4200,
    highlight: "pulse",
  },
  {
    id: "voice-clone",
    targetSelector: '[data-tour="clone-card"]',
    message: "Tap here to clone your own voice.",
    subMessage: "Record a 30-second sample and we'll generate a digital copy.",
    holdMs: 4500,
    highlight: "box",
    action: "click",
  },
  {
    id: "voice-library",
    targetSelector: '[data-tour="voice-library"]',
    message: "Or pick a voice from the library.",
    subMessage: "These work right away — no recording needed.",
    holdMs: 4500,
    highlight: "pulse",
  },
  {
    id: "voice-preview",
    targetSelector: '[data-tour="voice-first-preview"]',
    message: "Click any voice to hear it.",
    subMessage: "Click again to stop the preview.",
    holdMs: 4000,
    highlight: "box",
    action: "click",
  },
  {
    id: "voice-shared",
    targetSelector: '[data-tour="voice-shared-note"]',
    message: "Voices saved here also appear in Video Assistant.",
    subMessage: "One library across both — pair any voice with any face.",
    holdMs: 4500,
    highlight: "pulse",
  },
];
