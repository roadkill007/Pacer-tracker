import { motion } from 'framer-motion';

export function Scene2Map({ currentScene }: { currentScene: number }) {
  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex items-center"
      style={{ backgroundColor: 'var(--background)' }}
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -50, filter: "blur(10px)" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at top right, rgba(157,0,255,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-12 flex flex-row-reverse items-center justify-between">
        <div className="w-1/2 pl-12">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="font-display font-bold text-white leading-tight"
            style={{ fontSize: '4.5vw', marginBottom: '1.5rem' }}
          >
            Never lose <br />
            <span className="text-gradient">your way.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-white/60 font-body"
            style={{ fontSize: '1.6vw', marginBottom: '2rem' }}
          >
            Real-time GPS tracking with precision accuracy. Live pace, distance, and time mapping.
          </motion.p>

          <div className="space-y-4">
            {['GPS Pathing', 'Live Pace', 'Distance Estimator'].map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.15, duration: 0.5 }}
                className="flex items-center gap-4"
              >
                <div
                  className="rounded-full flex items-center justify-center font-bold"
                  style={{
                    width: '2.2vw',
                    height: '2.2vw',
                    background: 'rgba(157,0,255,0.2)',
                    color: 'var(--accent)',
                    fontSize: '1vw',
                  }}
                >
                  ✓
                </div>
                <div className="text-white/80 font-body" style={{ fontSize: '1.4vw' }}>{item}</div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          className="w-1/2 flex justify-center"
          style={{ perspective: '1000px' }}
          initial={{ opacity: 0, rotateY: -20, y: 50 }}
          animate={{ opacity: 1, rotateY: 10, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        >
          <div
            className="glass relative border border-white/20"
            style={{
              width: '22vw',
              height: '44vw',
              borderRadius: '3rem',
              padding: '0.75rem',
              boxShadow: '0 25px 60px rgba(157,0,255,0.15)',
            }}
          >
            <div
              className="w-full h-full overflow-hidden relative"
              style={{
                borderRadius: '2.5rem',
                backgroundColor: 'var(--surface)',
              }}
            >
              <img
                src="/video-pacer/images/map-ui.png"
                alt="Map Tracking UI"
                className="w-full h-full object-cover"
              />
              <motion.div
                className="absolute inset-0 mix-blend-overlay"
                style={{ background: 'rgba(157,0,255,0.2)' }}
                animate={{ opacity: [0.1, 0.4, 0.1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
