'use client';

import {useEffect, useState} from 'react';
import {usePathname} from 'next/navigation';

export default function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(distance > 0 && window.scrollY > distance / 2);
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  };

  return <div className={'back-to-top' + (visible ? ' is-visible' : '')}>
    <button type="button" aria-label="Back to top" tabIndex={visible ? 0 : -1}
      aria-hidden={!visible} onClick={scrollToTop}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5m-6 6 6-6 6 6"/>
      </svg>
    </button>
    <span className="back-to-top__tooltip" aria-hidden="true">Back to top</span>
  </div>;
}
