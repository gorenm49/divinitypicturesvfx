import { useState, useEffect, useRef } from 'react';
import introVideo from '../assets/Intro_divinity_pictures.mp4';

export default function LoadingScreen() {
  const [hidden, setHidden] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    // Ensure autoplay starts cleanly
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        // If autoplay is blocked by browser policy, dismiss intro cleanly
        setHidden(true);
      });
    }

    // Safety fallback in case video stalls or fails to fire onEnded
    const fallbackTimer = setTimeout(() => {
      setHidden(true);
    }, 8000);

    return () => clearTimeout(fallbackTimer);
  }, []);

  return (
    <div id="loading-screen" className={hidden ? 'hidden' : ''}>
      <video
        ref={videoRef}
        className="loading-intro-video"
        src={introVideo}
        autoPlay
        muted
        playsInline
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onEnded={() => setHidden(true)}
        onError={() => setHidden(true)}
        onContextMenu={(e) => e.preventDefault()}
      />
    </div>
  );
}
