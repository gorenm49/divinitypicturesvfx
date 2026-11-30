import { useState } from 'react';
import { useData } from '../../context/DataContext';

const ICON_PRESETS = [
  { name: 'auto_awesome', label: 'Magic / Sparkle' },
  { name: 'layers', label: 'Layers / Comp' },
  { name: 'movie_filter', label: 'Film / Cinema' },
  { name: 'blur_on', label: 'Motion Capture' },
  { name: 'view_in_ar', label: '3D / AR' },
  { name: 'videocam', label: 'Camera / Direction' },
  { name: 'palette', label: 'Color / Concept' },
  { name: 'flare', label: 'VFX Lighting' },
];

export default function ServicesManager() {
  const { services, addService, updateService, deleteService } = useData();

  // Modal states
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'delete' | null
  const [activeItem, setActiveItem] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [icon, setIcon] = useState('auto_awesome');

  const openCreateModal = () => {
    setActiveItem(null);
    setTitle('');
    setDesc('');
    setIcon('auto_awesome');
    setModalMode('create');
  };

  const openEditModal = (service) => {
    setActiveItem(service);
    setTitle(service.title);
    setDesc(service.desc);
    setIcon(service.icon || 'auto_awesome');
    setModalMode('edit');
  };

  const openDeleteModal = (service) => {
    setActiveItem(service);
    setModalMode('delete');
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveItem(null);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;

    if (modalMode === 'create') {
      addService({ title, desc, icon });
    } else if (modalMode === 'edit' && activeItem) {
      updateService({ id: activeItem.id, title, desc, icon });
    }

    closeModal();
  };

  const handleDelete = () => {
    if (activeItem) {
      deleteService(activeItem.id);
    }
    closeModal();
  };

  return (
    <div>
      <div className="admin-section-bar">
        <div>
          <h2 style={{ fontSize: 20, color: '#fff', marginBottom: 4 }}>Services Management</h2>
          <p className="admin-section-desc">
            Add, update, or remove studio services rendered in the "What We Do" section.
          </p>
        </div>
        <button type="button" className="admin-add-btn" onClick={openCreateModal}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            add
          </span>
          Add New Service
        </button>
      </div>

      <div className="admin-grid">
        {services.map((service) => (
          <div key={service.id} className="admin-item-card">
            <div className="admin-item-body">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: 'var(--admin-brown-light)',
                  color: 'var(--admin-gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <span className="material-symbols-outlined">{service.icon}</span>
              </div>
              <h3 className="admin-item-title">{service.title}</h3>
              <p className="admin-item-subtitle">{service.desc}</p>
              <div className="admin-item-actions">
                <button
                  type="button"
                  className="admin-btn-action edit"
                  onClick={() => openEditModal(service)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    edit
                  </span>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-btn-action delete"
                  onClick={() => openDeleteModal(service)}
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

      {/* Create / Edit Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {modalMode === 'create' ? 'Add New Service' : `Update "${activeItem?.title}"`}
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label">Service Title</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Virtual Production"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Select Icon</label>
                  <select
                    className="admin-form-select"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                  >
                    {ICON_PRESETS.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.label} ({p.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Description</label>
                  <textarea
                    className="admin-form-textarea"
                    placeholder="Describe this visual effects service..."
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {modalMode === 'create' ? 'Add Service' : 'Save Changes'}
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
                Confirm Removal
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: 'var(--admin-text-main)', fontSize: 14, lineHeight: 1.6 }}>
                Are you sure you want to remove <strong>"{activeItem?.title}"</strong> from studio services? This action will immediately update the live website.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="admin-btn-danger" onClick={handleDelete}>
                Delete Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
