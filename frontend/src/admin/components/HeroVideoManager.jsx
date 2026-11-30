import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { api } from '../../services/api';

function extractYouTubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]{11}).*/;
  const match = url.match(regExp);
  return match && match[2] ? match[2] : null;
}

export default function HeroVideoManager() {
  const { heroVideos, addHeroVideo, activateHeroVideo, deleteHeroVideo } = useData();

  const [modalMode, setModalMode] = useState(null); // 'create' | 'delete' | null
  const [activeItem, setActiveItem] = useState(null);

  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const openCreateModal = () => {
    setActiveItem(null);
    setTitle('');
    setVideoUrl('');
    setUploadError('');
    setModalMode('create');
  };

  const openDeleteModal = (video) => {
    setActiveItem(video);
    setModalMode('delete');
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveItem(null);
    setUploadError('');
  };

  const handleVideoFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadError('');
    setUploading(true);

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    try {
      const res = await api.upload(file);
      if (res.ok && res.data?.url) {
        setVideoUrl(res.data.url);
      } else {
        setUploadError(res.error || 'Upload failed. You can also paste a direct video URL.');
      }
    } catch {
      setUploadError('Backend unreachable. Please paste a direct video URL or start the backend.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;

    addHeroVideo({
      title: title.trim() || 'Hero Background Clip',
      video_url: videoUrl.trim(),
      is_active: true,
    });

    closeModal();
  };

  const handleDelete = () => {
    if (activeItem) {
      deleteHeroVideo(activeItem.id);
    }
    closeModal();
  };

  const renderVideoPreview = (url) => {
    const ytId = extractYouTubeId(url);
    if (ytId) {
      return (
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&showinfo=0&rel=0`}
          title="YouTube Hero Preview"
          style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }}
          allow="autoplay; encrypted-media"
        />
      );
    }
    return (
      <video
        src={url}
        autoPlay
        muted
        loop
        playsInline
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    );
  };

  return (
    <div>
      <div className="admin-section-bar">
        <div>
          <h2 style={{ fontSize: 20, color: '#fff', marginBottom: 4 }}>
            Hero Section Video Clip
          </h2>
          <p className="admin-section-desc">
            Add or remove the looping background video clip displayed in the Hero section on the main website.
          </p>
        </div>
        <button type="button" className="admin-add-btn" onClick={openCreateModal}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            add
          </span>
          Add Hero Video Clip
        </button>
      </div>

      {heroVideos.length === 0 ? (
        <div
          className="admin-card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 42, color: 'var(--admin-gold)', opacity: 0.7 }}
          >
            smart_display
          </span>
          <h3 style={{ color: '#fff', fontSize: 18 }}>No Hero Video Clip Configured</h3>
          <p style={{ color: 'var(--admin-text-muted)', maxWidth: 460, fontSize: 13 }}>
            The Hero section is currently showing the default dark background. Click &ldquo;Add Hero Video Clip&rdquo; to upload an MP4/WebM clip or link a video.
          </p>
        </div>
      ) : (
        <div className="admin-grid">
          {heroVideos.map((vid) => (
            <div key={vid.id} className="admin-card">
              <div className="admin-card-media" style={{ aspectRatio: '16/9', background: '#000' }}>
                {renderVideoPreview(vid.video_url)}
                <span
                  className="admin-card-badge"
                  style={{
                    background: vid.is_active ? 'rgba(16, 185, 129, 0.9)' : 'rgba(20, 20, 20, 0.85)',
                    color: '#fff',
                  }}
                >
                  {vid.is_active ? 'Active on Hero' : 'Inactive'}
                </span>
              </div>

              <div className="admin-card-body">
                <h3 className="admin-card-title">{vid.title}</h3>
                <p
                  className="admin-card-meta"
                  style={{
                    color: 'var(--admin-gold)',
                    wordBreak: 'break-all',
                    fontSize: 12,
                  }}
                >
                  {vid.video_url}
                </p>

                <div className="admin-card-actions" style={{ marginTop: 'auto' }}>
                  {!vid.is_active && (
                    <button
                      type="button"
                      className="admin-btn-action"
                      onClick={() => activateHeroVideo(vid.id)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                        check_circle
                      </span>
                      Set Active
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-btn-action delete"
                    onClick={() => openDeleteModal(vid)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                      delete
                    </span>
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {modalMode === 'create' && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Add Hero Section Video Clip</h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="admin-auth-form">
              <div className="admin-form-group">
                <label className="admin-form-label">Clip Title *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., 2026 Studio Hero Loop"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Upload Video File (MP4, WebM, MOV)</label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v,.ogg"
                  className="admin-form-input"
                  style={{ padding: 9, fontSize: 12 }}
                  onChange={handleVideoFileUpload}
                  disabled={uploading}
                />
                {uploading && (
                  <span style={{ fontSize: 12, color: 'var(--admin-gold)', marginTop: 4 }}>
                    Uploading video clip to backend...
                  </span>
                )}
                {uploadError && (
                  <span style={{ fontSize: 12, color: '#fca5a5', marginTop: 4 }}>
                    {uploadError}
                  </span>
                )}
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Or Video URL / YouTube URL *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="/uploads/clip.mp4 or https://youtu.be/..."
                  required
                />
                <span style={{ fontSize: 11, color: 'var(--admin-text-muted)', marginTop: 4 }}>
                  Tip: Uploading an MP4/WebM file guarantees zero player icons. YouTube embeds may briefly show YouTube&apos;s native indicator on load.
                </span>
              </div>

              {videoUrl && (
                <div className="admin-image-preview-box" style={{ height: 160 }}>
                  {renderVideoPreview(videoUrl)}
                </div>
              )}

              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary" disabled={uploading}>
                  Save &amp; Publish to Hero
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {modalMode === 'delete' && activeItem && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title" style={{ color: '#fca5a5' }}>
                Remove Hero Video
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p style={{ color: 'var(--admin-text-muted)', fontSize: 14, lineHeight: 1.6 }}>
              Are you sure you want to remove <strong style={{ color: '#fff' }}>{activeItem.title}</strong>? The public Hero section will immediately update.
            </p>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="admin-btn-danger" onClick={handleDelete}>
                Yes, Remove Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
