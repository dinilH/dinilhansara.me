'use client';
import {motion} from 'framer-motion';

export default function Reveal({children,className='',id}){
  return <motion.section id={id} className={className} initial={{opacity:0,y:28}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.12}} transition={{duration:.58,ease:[.2,.7,.2,1]}}>{children}</motion.section>;
}
