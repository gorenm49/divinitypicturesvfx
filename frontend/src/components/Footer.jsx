import logo from '../assets/logo.webp';

export default function Footer({ onNavigateAdmin }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };


  const footerLinks = {
    services: [
      'CGI & 3D Animation',
      'Compositing',
      'Matte Painting',
      'Motion Capture',
      'On-Set Supervision',
      'Virtual Production',
    ],
    company: [
      { label: 'About Us', id: 'awards' },
      { label: 'Our Team', id: 'awards' },
      { label: 'Projects', id: 'projects' },
      { label: 'Showreels', id: 'showreels' },
      { label: 'Contact', id: 'contact' }
      // 'About Us',
      // 'Our Team',
      // 'Projects',
      // 'Showreels',
      // 'Contact',
    ]
    // resources: [
    //   'Showreels',
    //   'Case Studies',
    //   'Blog',
    //   'Pipeline Overview',
    //   'FAQ',
    // ],
  };

  return (
    <footer id="footer">
      <div className="footer-gradient-line"></div>
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="footer-brand-name">
              <img src={logo} style={{ width: '90px', height: '90px' }} alt="Divinity Pictures" />
            </div>
            <p className="footer-brand-desc">
              Award-winning visual effects studio crafting cinematic experiences that
              redefine the boundaries of imagination.
            </p>
            <div className="footer-social-links">
              <a
                href="https://www.instagram.com/divinitypicturesllp?rpxt=bmQxaGpmczljNHFx"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <defs>
                    <radialGradient id="footer-ig-grad" cx="30%" cy="107%" r="150%">
                      <stop offset="0%" stopColor="#fdf497" />
                      <stop offset="5%" stopColor="#fdf497" />
                      <stop offset="45%" stopColor="#fd5949" />
                      <stop offset="60%" stopColor="#d6249f" />
                      <stop offset="90%" stopColor="#285AEB" />
                    </radialGradient>
                  </defs>
                  <circle cx="18" cy="18" r="18" fill="url(#footer-ig-grad)" />
                  <rect x="10.2" y="10.2" width="15.6" height="15.6" rx="4.4" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
                  <circle cx="18" cy="18" r="3.6" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
                  <circle cx="22.4" cy="13.6" r="1.05" fill="#FFFFFF" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/divinitypicturesvfx/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="18" fill="#0A66C2" />
                  <path
                    fill="#FFFFFF"
                    d="M13.3 15.1v9.2h-2.9v-9.2h2.9zm.2-2.9c0 .9-.7 1.6-1.7 1.6s-1.7-.7-1.7-1.6c0-.9.7-1.6 1.7-1.6s1.7.7 1.7 1.6zm12.4 7.2v4.9h-2.9v-4.6c0-1.2-.4-2-1.5-2-.8 0-1.3.5-1.5 1.1-.1.2-.1.5-.1.7v4.8H17V15.1h2.9v1.3c.4-.6 1.1-1.5 2.6-1.5 1.9 0 3.4 1.3 3.4 4.5z"
                  />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@DivinityPicturesVFX"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="Youtube"
              >
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="18" fill="#FF0000" />
                  <path
                    fill="#FFFFFF"
                    d="M27.3 14.2c-.2-.9-.9-1.6-1.8-1.8-1.6-.4-7.5-.4-7.5-.4s-5.9 0-7.5.4c-.9.2-1.6.9-1.8 1.8-.4 1.6-.4 3.8-.4 3.8s0 2.2.4 3.8c.2.9.9 1.6 1.8 1.8 1.6.4 7.5.4 7.5.4s5.9 0 7.5-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-3.8.4-3.8s0-2.2-.4-3.8z"
                  />
                  <polygon fill="#FF0000" points="16.1,20.7 21.1,18 16.1,15.3" />
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Services</h4>
            <ul className="footer-links">
              {footerLinks.services.map((link) => (
                <li key={link}>
                  <button
                    type="button"
                    onClick={() => scrollTo('services')}
                    className="footer-link"
                    style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Company</h4>
            <ul className="footer-links">
              {footerLinks.company.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className="footer-link"
                    style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>


        {/* <div>
            <h4 className="footer-col-title">Resources</h4>
            <ul className="footer-links">
              {footerLinks.resources.map((link) => (
                <li key={link}>
                  <a href="#" className="footer-link">{link}</a>
                </li>
              ))}
            </ul>
          </div> */}

        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} Divinity Pictures VFX. All rights reserved.
          </p>
          <div className="footer-legal">
            <a>Privacy Policy</a>
            <a>Terms of Service</a>
            <a>Cookie Settings</a>

          </div>
        </div>
      </div>
    </footer>
  );
}
