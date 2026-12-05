import { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';

const serviceLabels = {
  cgi: 'CGI & 3D Animation',
  compositing: 'Compositing',
  matte: 'Matte Painting',
  mocap: 'Motion Capture',
  full: 'Full VFX Pipeline',
  other: 'Other',
};

// Web3Forms API endpoint
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

// Web3Forms Access Key:
// Configured from .env (VITE_WEB3FORMS_ACCESS_KEY) with direct fallback
const WEB3FORMS_ACCESS_KEY = (
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
  '0fdb3577-2e81-4eb9-8755-b9561c18da6e'
).trim();

const TARGET_EMAIL = 'connect@divinitypictures.com';

export default function Contact() {
  const sectionRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    service: '',
    message: '',
  });
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (status === 'error') setStatus('idle');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    // If access key is placeholder
    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === 'YOUR_ACCESS_KEY_HERE') {
      setStatus('error');
      setErrorMessage(
        'Web3Forms Access Key is not configured. Please add your key to VITE_WEB3FORMS_ACCESS_KEY in .env, or use the email client button below.'
      );
      return;
    }

    const readableService = serviceLabels[formData.service] || formData.service || 'Not Specified';

    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `New Project Inquiry from ${formData.name} - Divinity Pictures`,
      from_name: 'Divinity Pictures Contact Form',
      name: formData.name,
      email: formData.email,
      company: formData.company || 'Not Specified',
      service: readableService,
      message: formData.message || 'No additional details provided.',
      replyto: formData.email,
      botcheck: '',
    };

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStatus('success');
        setFormData({ name: '', email: '', company: '', service: '', message: '' });

        // Also record inquiry in FastAPI backend database
        api.contact.submit({
          name: formData.name,
          email: formData.email,
          company: formData.company || 'Not Specified',
          service: readableService,
          message: formData.message || '',
        }).catch((e) => console.warn('Backend inquiry sync note:', e));
      } else {
        throw new Error(result.message || 'Failed to send message via Web3Forms.');
      }
    } catch (err) {
      console.error('Web3Forms submission error:', err);
      setStatus('error');
      setErrorMessage(
        err.message && !err.message.includes('fetch')
          ? `Error: ${err.message}`
          : 'Unable to send message via Web3Forms. Please use the button below to send directly via email.'
      );
    }
  };

  const handleMailtoFallback = () => {
    const readableService = serviceLabels[formData.service] || formData.service || 'Not Specified';
    const subject = encodeURIComponent(`Project Inquiry: ${formData.name} - Divinity Pictures`);
    const body = encodeURIComponent(
      `Full Name: ${formData.name}\n` +
      `Email Address: ${formData.email}\n` +
      `Company / Studio: ${formData.company || 'N/A'}\n` +
      `Requested Service: ${readableService}\n\n` +
      `Project Details:\n${formData.message}`
    );
    window.location.href = `mailto:${TARGET_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="section-padding" ref={sectionRef}>
      <div className="contact-glow"></div>
      <div className="container">
        <div className="contact-layout">
          <div className="contact-info">
            <div>
              <span className="section-label reveal">Get in Touch</span>
              <h2 className="section-title reveal reveal-delay-1">
                Let's Create Something Extraordinary
              </h2>
              <p className="section-subtitle reveal reveal-delay-2">
                Ready to bring your vision to life? Reach out and let's discuss how we can
                elevate your next project.
              </p>
            </div>

            <div className="reveal reveal-delay-3">
              <div className="contact-detail" style={{ marginBottom: 24 }}>
                <span className="material-symbols-outlined">mail</span>
                <a href="mailto:connect@divinitypictures.com">connect@divinitypictures.com</a>
              </div>
              <div className="contact-detail" style={{ marginBottom: 24 }}>
                <span className="material-symbols-outlined">call</span>
                <a href="tel:+917208892376">+91 7208892376</a>
              </div>
              <div className="contact-detail">
                <span className="material-symbols-outlined">location_on</span>
                <p>
                  1201, Shree Krishna Premises co-op. soc.Ltd, opposite Fun republic, Yash Raj lane,
                  New Link Road, Andheri (W). Mumbai-400053
                </p>
              </div>
            </div>
          </div>

          <div className="contact-form-card reveal reveal-delay-2">
            {status === 'success' ? (
              <div className="form-success-state">
                <div className="success-icon-circle">
                  <span className="material-symbols-outlined">check_circle</span>
                </div>
                <h3 className="success-title">Message Sent Successfully!</h3>
                <p className="success-desc">
                  Thank you for reaching out to Divinity Pictures. Your message has been sent to our
                  team at <strong style={{ color: 'var(--beige)' }}>{TARGET_EMAIL}</strong>. We will review
                  your project details and respond shortly.
                </p>
                <button
                  type="button"
                  className="form-submit"
                  onClick={() => setStatus('idle')}
                  style={{ marginTop: 28, maxWidth: '280px' }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Web3Forms Honeypot for spam protection */}
                <input type="checkbox" name="botcheck" className="hidden" style={{ display: 'none' }} />

                {status === 'error' && (
                  <div className="form-error-banner">
                    <div className="form-error-text">
                      <span className="material-symbols-outlined">warning</span>
                      <span>{errorMessage}</span>
                    </div>
                    <button
                      type="button"
                      className="mailto-fallback-btn"
                      onClick={handleMailtoFallback}
                    >
                      <span className="material-symbols-outlined">mail</span>
                      Send via Email Client
                    </button>
                  </div>
                )}

                <div className="form-group">
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    placeholder="Full Name *"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={status === 'sending'}
                  />
                </div>
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    placeholder="Email Address *"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={status === 'sending'}
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="company"
                    className="form-input"
                    placeholder="Company / Studio"
                    value={formData.company}
                    onChange={handleChange}
                    disabled={status === 'sending'}
                  />
                </div>
                <div className="form-group">
                  <div className="select-wrapper">
                    <select
                      name="service"
                      className="form-select"
                      value={formData.service}
                      onChange={handleChange}
                      disabled={status === 'sending'}
                    >
                      <option value="" disabled>
                        Select Service
                      </option>
                      <option value="cgi">CGI & 3D Animation</option>
                      <option value="compositing">Compositing</option>
                      <option value="matte">Matte Painting</option>
                      <option value="mocap">Motion Capture</option>
                      <option value="full">Full VFX Pipeline</option>
                      <option value="other">Other</option>
                    </select>
                    <span className="material-symbols-outlined">expand_more</span>
                  </div>
                </div>
                <div className="form-group">
                  <textarea
                    name="message"
                    className="form-input"
                    placeholder="Tell us about your project... *"
                    value={formData.message}
                    onChange={handleChange}
                    rows="5"
                    required
                    disabled={status === 'sending'}
                  />
                </div>
                <button
                  type="submit"
                  className="form-submit"
                  disabled={status === 'sending'}
                >
                  {status === 'sending' ? (
                    <span className="submit-loading">
                      <span className="submit-spinner"></span>
                      Sending Message...
                    </span>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
