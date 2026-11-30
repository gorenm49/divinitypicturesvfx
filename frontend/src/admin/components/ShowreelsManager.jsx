import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { api } from '../../services/api';

export default function ShowreelsManager() {
  const { showreels, addShowreel, updateShowreel, deleteShowreel } = useData();

  // Modal states
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'delete' | null
  const [activeItem, setActiveItem] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('01:30');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [badge, setBadge] = useState('Featured Reel');
  const [badgeType, setBadgeType] = useState('accent');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const openCreateModal = () => {
    setActiveItem(null);
    setTitle('');
    setDuration('01:30');
    setYoutubeUrl('https://youtu.be/GV-lTzx9SyU');
    setBadge('Featured Reel');
    setBadgeType('accent');
    setImageUrl('');
    setImagePreview('');
    setModalMode('create');
  };

  const openEditModal = (reel) => {
    setActiveItem(reel);
    setTitle(reel.title);
    setDuration(reel.duration || '01:30');
    setYoutubeUrl(reel.youtubeUrl || '');
    setBadge(reel.badge || 'Featured Reel');
    setBadgeType(reel.badgeType || 'accent');
    setImageUrl(typeof reel.image === 'string' ? reel.image : '');
    setImagePreview(reel.image || '');
    setModalMode('edit');
  };

  const openDeleteModal = (reel) => {
    setActiveItem(reel);
    setModalMode('delete');
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveItem(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);

      try {
        const res = await api.upload(file);
        if (res.ok && res.data?.url) {
          setImageUrl(res.data.url);
          setImagePreview(res.data.url);
        }
      } catch {
        // Fallback to DataURL
      }
    }
  };

  const handleUrlChange = (val) => {
    setImageUrl(val);
    setImagePreview(val);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !youtubeUrl.trim()) return;

    const thumbnail = imagePreview || imageUrl || '';

    if (modalMode === 'create') {
      addShowreel({
        title,
        duration: duration.trim() || '01:30',
        youtubeUrl: youtubeUrl.trim(),
        badge: badge.trim() || 'Showreel',
        badgeType,
        image: thumbnail,
      });
    } else if (modalMode === 'edit' && activeItem) {
      updateShowreel({
        id: activeItem.id,
        title: title.trim(),
        duration: duration.trim() || '01:30',
        youtubeUrl: youtubeUrl.trim(),
        badge: badge.trim() || 'Showreel',
        badgeType,
        image: thumbnail || activeItem.image,
      });
    }

    closeModal();
  };

  const handleDelete = () => {
    if (activeItem) {
      deleteShowreel(activeItem.id);
    }
    closeModal();
  };

  return (
    <div>
      <div className="admin-section-bar">
        <div>
          <h2 style={{ fontSize: 20, color: '#fff', marginBottom: 4 }}>
            Showreels & Breakdown Videos
          </h2>
          <p className="admin-section-desc">
            Add new YouTube showreel breakdowns or remove existing reels from the interactive carousel.
          </p>
        </div>
        <button type="button" className="admin-add-btn" onClick={openCreateModal}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            add
          </span>
          Add New Showreel
        </button>
      </div>

      <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {showreels.map((reel) => (
          <div key={reel.id} className="admin-item-card">
            <div className="admin-card-thumb-wrapper aspect-video">
              <img src={reel.image} alt={reel.title} className="admin-card-thumb" />
              <div className="admin-card-top-badges">
                <span className="admin-badge-pill">{reel.badge}</span>
                <span className="admin-badge-pill">{reel.duration}</span>
              </div>
            </div>
            <div className="admin-item-body">
              <h3 className="admin-item-title" style={{ fontSize: 16 }}>
                {reel.title}
              </h3>
              <p
                style={{
                  fontSize: 12,
                  color: 'var(--admin-gold)',
                  marginBottom: 16,
                  wordBreak: 'break-all',
                }}
              >
                Video ID: {reel.videoId}
              </p>
              <div className="admin-item-actions">
                <a
                  href={reel.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-btn-action"
                  style={{ textDecoration: 'none' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    play_circle
                  </span>
                  Watch Video
                </a>
                <button
                  type="button"
                  className="admin-btn-action"
                  onClick={() => openEditModal(reel)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    edit
                  </span>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-btn-action delete"
                  onClick={() => openDeleteModal(reel)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    delete
                  </span>
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Showreel Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {modalMode === 'create' ? 'Add New Showreel' : 'Edit Showreel'}
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label">Showreel Title</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Divinity Pictures — 2026 VFX Showreel"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">YouTube URL or Video Link</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="https://youtu.be/..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    required
                  />
                  <span style={{ fontSize: 11, color: 'var(--admin-text-muted)', marginTop: 4 }}>
                    Paste standard YouTube link (e.g. https://youtu.be/GV-lTzx9SyU or https://www.youtube.com/watch?v=...).
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Duration</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      placeholder="e.g. 01:45"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Badge Label</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      placeholder="e.g. Featured Reel"
                      value={badge}
                      onChange={(e) => setBadge(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Thumbnail Image (URL or Upload)</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="Paste thumbnail image URL..."
                    value={imageUrl.startsWith('data:') ? 'Uploaded local thumbnail' : imageUrl}
                    onChange={(e) => handleUrlChange(e.target.value)}
                  />
                  <div style={{ marginTop: 8 }}>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                        fontSize: 12,
                        color: 'var(--admin-gold)',
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                        upload_file
                      </span>
                      Or choose thumbnail image from computer
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>

                  {imagePreview && (
                    <div className="admin-image-preview-box" style={{ height: 160 }}>
                      <img src={imagePreview} alt="Thumbnail Preview" />
                    </div>
                  )}
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  Add Showreel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {modalMode === 'delete' && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title" style={{ color: 'var(--admin-danger)' }}>
                Remove Showreel
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: 'var(--admin-text-main)', fontSize: 14, lineHeight: 1.6 }}>
                Are you sure you want to remove <strong>"{activeItem?.title}"</strong> from the showreels carousel?
              </p>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="admin-btn-danger" onClick={handleDelete}>
                Delete Showreel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
