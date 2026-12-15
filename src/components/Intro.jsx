'use client';
import {useEffect, useRef, useState} from 'react';
import GradientASCII from './GradientASCII';

const colors = ['#2534dd', '#8a46ef', '#20baff', '#146fe8'];
const sessionKey = 'dinil-intro-played';
let playedInDocument = false;

function hasPlayedIntro(){
  if (playedInDocument) return true;
  try {
    return window.sessionStorage.getItem(sessionKey) === 'true';
  } catch {
    return false;
  }
}

function markIntroPlayed(){
  playedInDocument = true;
  try {
    window.sessionStorage.setItem(sessionKey, 'true');
  } catch {
    // Keep the in-memory flag when browser settings block storage.
  }
}

export default function Intro(){
  const sound = useRef(null);
  const active = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || hasPlayedIntro()) return;

    const audio = sound.current;
    const interactions = new AbortController();
    let started = false;
    const play = () => {
      if (audio.paused && !audio.ended) audio.play().catch(() => {});
    };

    const start = event => {
      if (!event.isTrusted) return;
      if (started) {
        // A wheel or swipe may start the visual before the browser allows sound.
        if (active.current && ['click', 'touchend', 'keydown'].includes(event.type)) play();
        return;
      }

      started = true;
      active.current = true;
      markIntroPlayed();
      play();
      setVisible(true);
    };

    for (const type of ['click', 'touchend', 'wheel', 'touchmove', 'keydown']) {
      window.addEventListener(type, start, {
        capture: true,
        passive: true,
        signal: interactions.signal
      });
    }

    return () => {
      interactions.abort();
      audio.pause();
    };
  },[]);

  const finish = event => {
    if (event.target !== event.currentTarget) return;
    active.current = false;
    sound.current.pause();
    setVisible(false);
  };

  return <><audio ref={sound} preload="auto" src="/assets/aurora-intro.wav"/>
    {visible && <div className="aurora-intro" aria-hidden="true" onAnimationEnd={finish}>
      <GradientASCII colors={colors} intro={false} lightMode cellSize={10} glyphOpacity={0.8} gradientOpacity={0.3} glow={3} flicker={0.29} softness={0.9} speed={0.2} grain={0} variation={4}/>
    </div>}
  </>;
}
