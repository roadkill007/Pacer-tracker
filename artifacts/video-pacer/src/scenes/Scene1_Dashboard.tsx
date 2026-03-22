import { motion } from 'framer-motion';

export function Scene1Dashboard({ currentScene }: { currentScene: number }) {
  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex items-center"
      style={{ backgroundColor: 'var(--background)' }}
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100, filter: "blur(10px)" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(57,255,20,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-12 flex items-center justify-between">
        <div className="w-1/2 pr-12">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="font-display font-bold text-white leading-tight"
            style={{ fontSize: '4.5vw', marginBottom: '1.5rem' }}
          >
            Track every <br />
            <span className="text-gradient">heartbeat.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-white/60 font-body"
            style={{ fontSize: '1.6vw', marginBottom: '2rem' }}
          >
            Beautiful analytics and weekly bar charts. Real-time stats to keep you moving forward.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="glass-dark rounded-2xl inline-flex gap-8"
            style={{ padding: '1.5rem 2rem' }}
          >
            <div>
              <div className="font-bold text-primary font-display" style={{ fontSize: '2.5vw' }}>12.4</div>
              <div className="text-white/50 font-body" style={{ fontSize: '1vw' }}>Miles this week</div>
            </div>
            <div className="w-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
            <div>
              <div className="font-bold font-display" style={{ fontSize: '2.5vw', color: 'var(--accent)' }}>4,200</div>
              <div className="text-white/50 font-body" style={{ fontSize: '1vw' }}>Calories burned</div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="w-1/2 flex justify-center"
          style={{ perspective: '1000px' }}
          initial={{ opacity: 0, rotateY: 20 }}
          animate={{ opacity: 1, rotateY: -10 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        >
          <div
            className="glass relative border border-white/20"
            style={{
              width: '22vw',
              height: '44vw',
              borderRadius: '3rem',
              padding: '0.75rem',
              boxShadow: '0 25px 60px rgba(57,255,20,0.15)',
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
                src="/video-pacer/images/dashboard-ui.png"
                alt="Dashboard UI"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 mix-blend-overlay"
                style={{ background: 'linear-gradient(135deg, rgba(57,255,20,0.1) 0%, transparent 100%)' }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
