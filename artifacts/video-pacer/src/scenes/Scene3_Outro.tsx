import { motion } from 'framer-motion';

export function Scene3Outro({ currentScene }: { currentScene: number }) {
  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex flex-col items-center justify-center"
      style={{ backgroundColor: 'var(--background)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <video
          src="/video-pacer/videos/running-bg.mp4"
          autoPlay
          muted
          loop
          className="w-full h-full object-cover opacity-20"
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, var(--background) 0%, rgba(5,5,5,0.7) 50%, var(--background) 100%)',
          }}
        />
      </div>

      <motion.div
        initial={{ scale: 1.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-gradient font-display font-bold tracking-tighter"
        style={{ fontSize: '10vw' }}
      >
        PACER
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="relative z-10 text-gradient font-medium font-body"
        style={{ marginTop: '2rem', fontSize: '2vw' }}
      >
        Available on iOS &amp; Android
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="relative z-10 flex gap-6"
        style={{ marginTop: '3rem' }}
      >
        {['App Store', 'Google Play'].map((label) => (
          <div
            key={label}
            className="glass border border-white/20 text-white font-medium font-body"
            style={{
              padding: '1rem 2.5rem',
              borderRadius: '9999px',
              fontSize: '1.2vw',
            }}
          >
            {label}
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}
