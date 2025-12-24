import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Camera, Sparkles, Hand, Heart, Type } from 'lucide-react';
import Scene from './components/Scene';
import { initializeHandLandmarker, predictWebcam } from './services/gestureService';
import { GestureType, ShapeType } from './types';

const App: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const [currentShape, setCurrentShape] = useState<ShapeType>(ShapeType.TREE);
  const [detectedGesture, setDetectedGesture] = useState<GestureType>(GestureType.NONE);
  const [loading, setLoading] = useState(true);
  const [cameraPermission, setCameraPermission] = useState(false);

  // Initialize MediaPipe
  useEffect(() => {
    const init = async () => {
      try {
        await initializeHandLandmarker();
        setLoading(false);
      } catch (error) {
        console.error("Failed to initialize MediaPipe", error);
      }
    };
    init();
  }, []);

  // Gesture Recognition Loop
  useEffect(() => {
    if (loading || !cameraPermission) return;

    const interval = setInterval(() => {
      if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
        const gesture = predictWebcam(webcamRef.current.video);
        setDetectedGesture(gesture);
        
        // Map Gesture to Shape
        switch (gesture) {
            case GestureType.OPEN_HAND:
                setCurrentShape(ShapeType.EXPLOSION);
                break;
            case GestureType.HEART_PINCH:
                setCurrentShape(ShapeType.HEART);
                break;
            case GestureType.FOUR_FINGERS:
                setCurrentShape(ShapeType.TEXT);
                break;
            case GestureType.NONE:
            default:
                // Optional: Return to tree automatically if no gesture? 
                // Or stick to last state? The prompt implies interaction triggers effects.
                // Let's return to Tree if hands disappear for a while or if neutral.
                // For better UX, let's auto-return to tree if NO gesture is found.
                setCurrentShape(ShapeType.TREE);
                break;
        }
      }
    }, 150); // Check every 150ms

    return () => clearInterval(interval);
  }, [loading, cameraPermission]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-10">
        <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
            <color attach="background" args={['#050505']} />
            <fog attach="fog" args={['#050505', 10, 30]} />
            <Scene shapeType={currentShape} />
            <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3} />
        </Canvas>
      </div>

      {/* Camera Feed (Small & Debugging) */}
      <div className="absolute bottom-4 right-4 z-20 w-32 h-24 rounded-lg overflow-hidden border-2 border-white/20 shadow-lg bg-black">
        <Webcam
          ref={webcamRef}
          className="w-full h-full object-cover transform scale-x-[-1]"
          onUserMedia={() => setCameraPermission(true)}
          mirrored={false} 
        />
      </div>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 p-6 z-20 text-white/90">
        <h1 className="text-3xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-red-500">
            Christmas Magic
        </h1>
        <p className="text-sm text-gray-400 max-w-xs mb-6">
            Use hand gestures to control the particles. 
            Ensure your hand is visible in the camera preview.
        </p>

        <div className="space-y-4">
            <div className={`flex items-center gap-3 transition-opacity ${detectedGesture === GestureType.OPEN_HAND ? 'opacity-100 text-yellow-300' : 'opacity-50'}`}>
                <div className="p-2 bg-white/10 rounded-lg"><Sparkles size={20} /></div>
                <span>Open 5 Fingers: Explosion</span>
            </div>
            <div className={`flex items-center gap-3 transition-opacity ${detectedGesture === GestureType.HEART_PINCH ? 'opacity-100 text-pink-400' : 'opacity-50'}`}>
                <div className="p-2 bg-white/10 rounded-lg"><Heart size={20} /></div>
                <span>Thumb & Index Pinch: Love</span>
            </div>
            <div className={`flex items-center gap-3 transition-opacity ${detectedGesture === GestureType.FOUR_FINGERS ? 'opacity-100 text-blue-300' : 'opacity-50'}`}>
                <div className="p-2 bg-white/10 rounded-lg"><Type size={20} /></div>
                <span>4 Fingers: Best Wishes</span>
            </div>
        </div>

        {loading && (
             <div className="mt-8 flex items-center gap-2 text-yellow-400">
                <div className="animate-spin h-4 w-4 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
                Loading Vision Model...
             </div>
        )}
      </div>

      {/* Current State Indicator */}
      <div className="absolute top-6 right-6 z-20">
         <span className="px-4 py-2 rounded-full bg-white/10 backdrop-blur border border-white/10 text-sm font-mono tracking-wider">
            MODE: {currentShape}
         </span>
      </div>
    </div>
  );
};

export default App;
