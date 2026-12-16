'use client';

import {useRef} from 'react';
import {LazyMotion, domAnimation, m, useReducedMotion, useScroll, useTransform} from 'framer-motion';

// Motion values update transforms without re-rendering the page on scroll.
export default function ScrollDepth({children}) {
  const target = useRef(null);
  const reducedMotion = useReducedMotion();
  const {scrollYProgress} = useScroll({
    target,
    offset: ['start end', 'center center']
  });
  const scale = useTransform(scrollYProgress, [0, 1], [.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return <LazyMotion features={domAnimation}>
    <m.div ref={target} style={reducedMotion ? undefined : {scale, y}}>
      {children}
    </m.div>
  </LazyMotion>;
}
