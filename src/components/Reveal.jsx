'use client';
import {LazyMotion, domAnimation, m, useReducedMotion} from 'framer-motion';

export default function Reveal({children,className='',id,immediate=false,as='section'}){
  const reducedMotion = useReducedMotion();
  const Element = as === 'article' ? m.article : m.section;
  return <LazyMotion features={domAnimation}>
    <Element id={id} className={className}
      initial={immediate ? false : {opacity:0,y:36,scale:.985}}
      animate={reducedMotion || immediate ? {opacity:1,y:0,scale:1} : undefined}
      whileInView={{opacity:1,y:0,scale:1}}
      viewport={{once:true,amount:'some',margin:'0px 0px -40px 0px'}}
      transition={{duration:reducedMotion ? 0 : .8,ease:[.16,1,.3,1]}}
    >{children}</Element>
  </LazyMotion>;
}
