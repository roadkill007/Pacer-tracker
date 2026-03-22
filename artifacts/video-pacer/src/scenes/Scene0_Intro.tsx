import { motion } from 'framer-motion';

export function Scene0Intro({ currentScene }: { currentScene: number }) {
  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0">
        <video
          src="/video-pacer/videos/running-bg.mp4"
          autoPlay
          muted
          loop
          className="w-full h-full object-cover opacity-40 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background opacity-80" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, y: 50, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="text-gradient font-display font-bold tracking-tighter"
          style={{ fontSize: '10vw' }}
        >
          PACER
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-6 text-white/80 font-medium tracking-wide font-body"
          style={{ fontSize: '2.2vw' }}
        >
          Outrun Your Limits
        </motion.div>
      </div>

      <motion.div
        className="absolute rounded-full"
        style={{
          top: '25%', left: '25%',
          width: '30vw', height: '30vw',
          background: 'rgba(57,255,20,0.15)',
          filter: 'blur(80px)',
        }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          bottom: '25%', right: '25%',
          width: '30vw', height: '30vw',
          background: 'rgba(157,0,255,0.15)',
          filter: 'blur(80px)',
        }}
        animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
