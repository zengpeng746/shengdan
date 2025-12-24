import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { GestureType } from "../types";

let handLandmarker: HandLandmarker | null = null;
let runningMode: "IMAGE" | "VIDEO" = "VIDEO";

export const initializeHandLandmarker = async () => {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
  );
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
      delegate: "GPU",
    },
    runningMode: runningMode,
    numHands: 2,
  });
};

export const predictWebcam = (video: HTMLVideoElement): GestureType => {
  if (!handLandmarker || !video) return GestureType.NONE;

  const startTimeMs = performance.now();
  if (video.currentTime > 0) {
    const results = handLandmarker.detectForVideo(video, startTimeMs);
    
    if (results.landmarks && results.landmarks.length > 0) {
        // We prioritize gestures
        const landmarks = results.landmarks[0]; // First hand
        const landmarks2 = results.landmarks[1]; // Second hand (if any)

        // Helper: Check if finger is extended
        // Simple check: Tip Y is lower than PIP Y (Screen coordinates: 0 is top)
        // Actually, let's use a simpler heuristic for open hand: 
        // distance from wrist to tip > distance from wrist to PIP
        
        const isFingerExtended = (lm: any[], fingerTipIdx: number, fingerPipIdx: number) => {
            // Calculate distance from wrist (0)
            const wrist = lm[0];
            const tip = lm[fingerTipIdx];
            const pip = lm[fingerPipIdx];
            
            const distTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
            const distPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
            
            return distTip > distPip;
        };

        const countExtendedFingers = (lm: any[]) => {
            let count = 0;
            if (isFingerExtended(lm, 4, 2)) count++; // Thumb (Checking vs IP instead of PIP mostly works)
            if (isFingerExtended(lm, 8, 6)) count++; // Index
            if (isFingerExtended(lm, 12, 10)) count++; // Middle
            if (isFingerExtended(lm, 16, 14)) count++; // Ring
            if (isFingerExtended(lm, 20, 18)) count++; // Pinky
            return count;
        };

        const fingers1 = countExtendedFingers(landmarks);
        const fingers2 = landmarks2 ? countExtendedFingers(landmarks2) : 0;
        const totalFingers = fingers1 + fingers2;

        // 1. Five Fingers Open (Total >= 5 on one hand or >= 9 on both)
        // Requirement: "Five fingers open -> Explosion"
        if (fingers1 === 5 && (!landmarks2 || fingers2 === 5)) {
            return GestureType.OPEN_HAND;
        }

        // 2. Four Fingers -> Text "Every day happy..."
        if (fingers1 === 4 && (!landmarks2 || fingers2 === 0)) {
            return GestureType.FOUR_FINGERS;
        }

        // 3. Heart Gesture
        // Detection: Index (8) and Thumb (4) tips are close to each other
        // Calculate distance between tip 4 and tip 8
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const distance = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
        
        // Threshold depends on coordinate space (usually normalized 0-1)
        // If distance is small (< 0.05) and other fingers are NOT fully extended (maybe)
        // Or if it's the "Finger Heart" (Thumb and Index crossed). 
        // Simplest "Pinch" or "Bi Xin" logic:
        if (distance < 0.1) {
             return GestureType.HEART_PINCH;
        }
    }
  }
  return GestureType.NONE;
};
