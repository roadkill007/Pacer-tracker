import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Scene0Intro } from '../../scenes/Scene0_Intro';
import { Scene1Dashboard } from '../../scenes/Scene1_Dashboard';
import { Scene2Map } from '../../scenes/Scene2_Map';
import { Scene3Outro } from '../../scenes/Scene3_Outro';

const SCENE_DURATIONS = [
  4000,
  4500,
  4500,
  4000,
];

export default function VideoTemplate() {
  const [currentScene, setCurrentScene] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentScene((prev) => (prev + 1) % SCENE_DURATIONS.length);
    }, SCENE_DURATIONS[currentScene]);
    return () => clearTimeout(timer);
  }, [currentScene]);

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ backgroundColor: 'var(--background)' }}>
      <AnimatePresence mode="wait">
        {currentScene === 0 && <Scene0Intro key="scene-0" currentScene={currentScene} />}
        {currentScene === 1 && <Scene1Dashboard key="scene-1" currentScene={currentScene} />}
        {currentScene === 2 && <Scene2Map key="scene-2" currentScene={currentScene} />}
        {currentScene === 3 && <Scene3Outro key="scene-3" currentScene={currentScene} />}
      </AnimatePresence>
    </div>
  );
}
