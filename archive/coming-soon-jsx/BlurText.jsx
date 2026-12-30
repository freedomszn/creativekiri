import { motion, MotionConfig } from 'motion/react';

/*
 * BlurText, after the React Bits component of the same name
 * (https://reactbits.dev/c/text-animations):
 * each word starts blurred and offset, then crisply resolves
 * into place with a stagger.
 */
export default function BlurText({
  text,
  className = '',
  delay = 180,
  startDelay = 0,
  blur = 10,
  distance = 36,
  stepDuration = 0.45
}) {
  const words = text.split(' ');

  return (
    <MotionConfig reducedMotion="user">
      <span className={className} style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="sr-only">{text}</span>
        {words.map((word, index) => (
          <motion.span
            aria-hidden="true"
            key={`${word}-${index}`}
            style={{ display: 'inline-block', willChange: 'transform, filter, opacity' }}
            initial={{ filter: `blur(${blur}px)`, opacity: 0, y: -distance }}
            animate={{
              filter: [`blur(${blur}px)`, `blur(${blur / 2}px)`, 'blur(0px)', 'blur(0px)', `blur(${blur}px)`],
              opacity: [0, 0.5, 1, 1, 0],
              y: [-distance, distance / 10, 0, 0, -distance * 0.6]
            }}
            transition={{
              duration: 3.8,
              times: [0, 0.12, 0.24, 0.84, 1],
              delay: (startDelay + index * delay) / 1000,
              repeat: Infinity,
              repeatDelay: 0.35,
              ease: [0.22, 1, 0.36, 1]
            }}
          >
            {index < words.length - 1 ? `${word}\u00A0` : word}
          </motion.span>
        ))}
      </span>
    </MotionConfig>
  );
}
