import { useState, useEffect, useRef, useCallback } from 'react';
import { useData } from '../context/DataContext';

export default function Showreels() {
  const { showreels: reels } = useData();
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeReel, setActiveReel] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalClosing, setModalClosing] = useState(false);
  const sectionRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (activeIndex >= reels.length && reels.length > 0) {
      setActiveIndex(0);
    }
  }, [reels.length, activeIndex]);

  /* ── Intersection observer for reveal animations ── */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.1 }
    );

    const reveals = sectionRef.current?.querySelectorAll('.reveal');
    reveals?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  /* ── Modal open / close handlers ── */
  const openModal = useCallback((reel) => {
    setActiveReel(reel);
    setModalOpen(true);
    setModalClosing(false);
    document.body.style.overflow = 'hidden';
  }, []);

  const closeModal = useCallback(() => {
    setModalClosing(true);
    // Wait for the exit animation to finish before unmounting
    setTimeout(() => {
      setModalOpen(false);
      setModalClosing(false);
      document.body.style.overflow = '';
    }, 500);
  }, []);

  /* ── Close on Escape key ── */
  useEffect(() => {
    if (!modalOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalOpen, closeModal]);

  /* ── Carousel helpers ── */
  if (!reels || reels.length === 0) {
    return (
      <section id="showreels" className="section-padding" ref={sectionRef}>
        <div className="container">
          {/* <div className="label-with-lines reveal">
            <div className="label-line"></div>
            <span className="section-label" style={{ marginBottom: 0 }}>
              Showreels
            </span>
            <div className="label-line"></div>
          </div> */}
          <h2
            className="section-title reveal reveal-delay-1"
            style={{ textAlign: 'center', marginBottom: 40 }}
          >
            See Our Craft in Motion
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--beige)', opacity: 0.7 }}>
            No showreels currently published. Use the Admin Portal to add reels.
          </p>
        </div>
      </section>
    );
  }

  const currentIdx = activeIndex % reels.length;
  const left = (currentIdx - 1 + reels.length) % reels.length;
  const center = currentIdx;
  const right = (currentIdx + 1) % reels.length;

  const goNext = () => setActiveIndex((prev) => (prev + 1) % reels.length);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + reels.length) % reels.length);

  return (
    <section id="showreels" className="section-padding" ref={sectionRef}>
      <div className="container">
        {/* <div className="label-with-lines reveal">
          <div className="label-line"></div>
          <span className="section-label" style={{ marginBottom: 0 }}>
            Showreels
          </span>
          <div className="label-line"></div>
        </div> */}
        <h2
          className="section-title reveal reveal-delay-1"
          style={{ textAlign: 'center', marginBottom: 80 }}
        >
          See Our Craft in Motion
        </h2>

        <div className="showreels-carousel reveal reveal-delay-2">
          <button
            type="button"
            className="carousel-nav-btn left"
            onClick={goPrev}
            aria-label="Previous Showreel"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>

          {/* Left side reel */}
          <div
            className="reel-card side"
            onClick={() => {
              setActiveIndex(left);
              openModal(reels[left]);
            }}
            title={`Click to watch: ${reels[left].title}`}
          >
            <img src={reels[left].image} alt={reels[left].title} />
            <div className="reel-side-dark"></div>
            <div className="reel-play-mini">
              <span className="material-symbols-outlined">play_arrow</span>
            </div>
            <div className="reel-info">
              <span className={`reel-badge ${reels[left].badgeType}`}>
                {reels[left].badge}
              </span>
              <div className="reel-side-bottom">
                <div className="reel-title">{reels[left].title}</div>
                <span className="reel-duration">{reels[left].duration}</span>
              </div>
            </div>
          </div>

          {/* Center reel */}
          <div
            className="reel-card center"
            onClick={() => openModal(reels[center])}
            title={`Click to watch: ${reels[center].title}`}
          >
            <img src={reels[center].image} alt={reels[center].title} />
            <div className="reel-overlay"></div>
            <div className="reel-play">
              <span className="material-symbols-outlined">play_arrow</span>
            </div>
            <div className="reel-info">
              <span className={`reel-badge ${reels[center].badgeType}`}>
                {reels[center].badge}
              </span>
              <div className="reel-center-bottom">
                <div className="reel-title">{reels[center].title}</div>
                <span className="reel-duration">{reels[center].duration}</span>
              </div>
            </div>
          </div>

          {/* Right side reel */}
          <div
            className="reel-card side"
            onClick={() => {
              setActiveIndex(right);
              openModal(reels[right]);
            }}
            title={`Click to watch: ${reels[right].title}`}
          >
            <img src={reels[right].image} alt={reels[right].title} />
            <div className="reel-side-dark"></div>
            <div className="reel-play-mini">
              <span className="material-symbols-outlined">play_arrow</span>
            </div>
            <div className="reel-info">
              <span className={`reel-badge ${reels[right].badgeType}`}>
                {reels[right].badge}
              </span>
              <div className="reel-side-bottom">
                <div className="reel-title">{reels[right].title}</div>
                <span className="reel-duration">{reels[right].duration}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="carousel-nav-btn right"
            onClick={goNext}
            aria-label="Next Showreel"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>

        <div className="carousel-dots">
          {reels.map((reel, i) => (
            <button
              key={reel.id}
              type="button"
              className={`carousel-dot ${i === activeIndex ? 'active' : ''}`}
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to ${reel.title}`}
            />
          ))}
        </div>
      </div>

      {/* ── Video Popup Modal ── */}
      {modalOpen && (
        <div
          className={`reel-modal-backdrop ${modalClosing ? 'closing' : ''}`}
          onClick={closeModal}
          ref={modalRef}
        >
          {/* Ambient glow effects */}
          <div className="reel-modal-glow reel-modal-glow--left" />
          <div className="reel-modal-glow reel-modal-glow--right" />

          <div
            className={`reel-modal-container ${modalClosing ? 'closing' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button className="reel-modal-close" onClick={closeModal} aria-label="Close">
              <span className="material-symbols-outlined">close</span>
            </button>

            {/* Header */}
            <div className={`reel-modal-header ${modalClosing ? 'closing' : ''}`}>
              <span className="reel-modal-badge">{activeReel.badge || 'Now Playing'}</span>
              <h3 className="reel-modal-title">{activeReel.title}</h3>
            </div>

            {/* Video frame */}
            <div className={`reel-modal-frame ${modalClosing ? 'closing' : ''}`}>
              <iframe
                src={modalClosing ? '' : activeReel.embedUrl}
                title={activeReel.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
