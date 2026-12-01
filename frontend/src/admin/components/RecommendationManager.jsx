import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { api } from '../../services/api';

export default function RecommendationManager() {
  const { recommendations, addRecommendation, updateRecommendation, deleteRecommendation } = useData();

  // Modal states
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'delete' | null
  const [activeItem, setActiveItem] = useState(null);

  // Form states
  const [year, setYear] = useState('2026');
  const [type, setType] = useState('Movie');
  const [modalHeading, setModalHeading] = useState('');
  const [modalBody, setModalBody] = useState('');
  const [modalFooter, setModalFooter] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const openCreateModal = () => {
    setActiveItem(null);
    setYear(`${new Date().getFullYear()}`);
    setType('Movie');
    setModalHeading('');
    setModalBody('');
    setModalFooter('');
    setImageUrl('');
    setImagePreview('');
    setModalMode('create');
  };

  const openEditModal = (rec) => {
    setActiveItem(rec);
    setYear(rec.year);
    setType(rec.type);
    setModalHeading(rec.modal_heading || '');
    setModalBody(rec.modal_body || '');
    setModalFooter(rec.modal_footer || '');
    setImageUrl(typeof rec.image === 'string' ? rec.image : '');
    setImagePreview(rec.image);
    setModalMode('edit');
  };

  const openDeleteModal = (rec) => {
    setActiveItem(rec);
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

    const posterImage =
      imagePreview ||
      imageUrl ||
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&auto=format&fit=crop&q=80';

    if (modalMode === 'create') {
      addRecommendation({
        name: 'Recommendation Poster',
        year,
        type,
        tag: '',
        image: posterImage,
        modal_heading: modalHeading.trim(),
        modal_body: modalBody.trim(),
        modal_footer: modalFooter.trim(),
      });
    } else if (modalMode === 'edit' && activeItem) {
      updateRecommendation({
        id: activeItem.id,
        name: activeItem.name || 'Recommendation Poster',
        year,
        type,
        tag: '',
        image: posterImage,
        modal_heading: modalHeading.trim(),
        modal_body: modalBody.trim(),
        modal_footer: modalFooter.trim(),
      });
    }

    closeModal();
  };

  const handleDelete = () => {
    if (activeItem) {
      deleteRecommendation(activeItem.id);
    }
    closeModal();
  };

  return (
    <div>
      <div className="admin-section-bar">
        <div>
          <h2 style={{ fontSize: 20, color: '#fff', marginBottom: 4 }}>
            Recommendation Section Management
          </h2>
          <p className="admin-section-desc">
            Manage highlighted studio productions (Starbright, Baramulla) displayed with award styling.
          </p>
        </div>
        <button type="button" className="admin-add-btn" onClick={openCreateModal}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            add
          </span>
          Add Recommendation
        </button>
      </div>

      <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {recommendations.map((rec) => (
          <div key={rec.id} className="admin-item-card">
            <div className="admin-card-thumb-wrapper">
              <img src={rec.image} alt={rec.name} className="admin-card-thumb" />
              <div className="admin-card-top-badges">
                <span className="admin-badge-pill">{rec.year}</span>
                <span className="admin-badge-pill" style={{ background: 'rgba(90, 62, 43, 0.9)' }}>
                  {rec.type}
                </span>
              </div>
            </div>
            <div className="admin-item-body">
              <div className="admin-item-actions" style={{ marginTop: 0 }}>
                <button
                  type="button"
                  className="admin-btn-action edit"
                  onClick={() => openEditModal(rec)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    edit
                  </span>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-btn-action delete"
                  onClick={() => openDeleteModal(rec)}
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

      {/* Create / Edit Recommendation Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {modalMode === 'create' ? 'Add Recommendation Poster' : 'Update Recommendation Poster'}
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Year</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      placeholder="e.g. 2026"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Format / Type</label>
                    <select
                      className="admin-form-select"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                    >
                      <option value="Movie">Movie</option>
                      <option value="Web Series">Web Series</option>
                    </select>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Poster Image (URL or Upload)</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="Paste image URL..."
                    value={imageUrl.startsWith('data:') ? 'Uploaded local image' : imageUrl}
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
                      Or choose an image from computer
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>

                  {imagePreview && (
                    <div className="admin-image-preview-box">
                      <img src={imagePreview} alt="Poster Preview" />
                    </div>
                  )}
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Modal Heading (H2 Bold)</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Recognised at FICCI Frames 2026 for Best International VFX in Film"
                    value={modalHeading}
                    onChange={(e) => setModalHeading(e.target.value)}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Modal Description (H3)</label>
                  <textarea
                    className="admin-form-textarea"
                    rows={5}
                    placeholder="Enter the recognition details or story..."
                    value={modalBody}
                    onChange={(e) => setModalBody(e.target.value)}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Modal Closing Highlight (H2 Bold)</label>
                  <textarea
                    className="admin-form-textarea"
                    rows={2}
                    placeholder="e.g. A proud moment for Divinity Pictures VFX..."
                    value={modalFooter}
                    onChange={(e) => setModalFooter(e.target.value)}
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {modalMode === 'create' ? 'Add Recommendation' : 'Save Changes'}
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
                Remove Recommendation
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: 'var(--admin-text-main)', fontSize: 14, lineHeight: 1.6 }}>
                Are you sure you want to remove <strong>"{activeItem?.name}"</strong> from curated recommendations?
              </p>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="admin-btn-danger" onClick={handleDelete}>
                Delete Recommendation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
