import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { api } from '../../services/api';

export default function ProjectsManager() {
  const { projects, addProject, updateProject, deleteProject } = useData();

  // Search and filter
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');

  // Modal states
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'delete' | null
  const [activeItem, setActiveItem] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [year, setYear] = useState('2026');
  const [type, setType] = useState('Movie');
  const [tag, setTag] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const openCreateModal = () => {
    setActiveItem(null);
    setName('');
    setYear(`${new Date().getFullYear()}`);
    setType('Movie');
    setTag('Supernatural Thriller');
    setImageUrl('');
    setImagePreview('');
    setModalMode('create');
  };

  const openEditModal = (project) => {
    setActiveItem(project);
    setName(project.name);
    setYear(project.year);
    setType(project.type);
    setTag(project.tag);
    setImageUrl(typeof project.image === 'string' ? project.image : '');
    setImagePreview(project.image);
    setModalMode('edit');
  };

  const openDeleteModal = (project) => {
    setActiveItem(project);
    setModalMode('delete');
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveItem(null);
  };

  // Handle local file upload with FastAPI backend support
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
    if (!name.trim()) return;

    const posterImage = imagePreview || imageUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80';

    if (modalMode === 'create') {
      addProject({
        name,
        year,
        type,
        tag: tag.trim() || 'Visual Effects',
        image: posterImage,
      });
    } else if (modalMode === 'edit' && activeItem) {
      updateProject({
        id: activeItem.id,
        name,
        year,
        type,
        tag: tag.trim() || activeItem.tag,
        image: posterImage,
      });
    }

    closeModal();
  };

  const handleDelete = () => {
    if (activeItem) {
      deleteProject(activeItem.id);
    }
    closeModal();
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.tag.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || p.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      <div className="admin-section-bar">
        <div>
          <h2 style={{ fontSize: 20, color: '#fff', marginBottom: 4 }}>
            Filmography & Projects Management
          </h2>
          <p className="admin-section-desc">
            Manage movie and web series titles, posters, release years, and genre tags.
          </p>
        </div>
        <button type="button" className="admin-add-btn" onClick={openCreateModal}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            add
          </span>
          Add New Project
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          gap: 14,
          marginBottom: 24,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
          <input
            type="text"
            className="admin-form-input"
            placeholder="Search projects by title or genre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: 38 }}
          />
          <span
            className="material-symbols-outlined"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--admin-text-muted)',
              fontSize: 18,
            }}
          >
            search
          </span>
        </div>

        <div style={{ width: 160 }}>
          <select
            className="admin-form-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Formats</option>
            <option value="Movie">Movies</option>
            <option value="Web Series">Web Series</option>
          </select>
        </div>
      </div>

      {/* Grid of Posters */}
      <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
        {filteredProjects.map((project) => (
          <div key={project.id} className="admin-item-card">
            <div className="admin-card-thumb-wrapper">
              <img src={project.image} alt={project.name} className="admin-card-thumb" />
              <div className="admin-card-top-badges">
                <span className="admin-badge-pill">{project.year}</span>
                <span
                  className="admin-badge-pill"
                  style={{
                    background: project.type === 'Movie' ? 'rgba(90, 62, 43, 0.9)' : 'rgba(28, 55, 90, 0.9)',
                    color: project.type === 'Movie' ? '#fff' : '#93c5fd',
                  }}
                >
                  {project.type}
                </span>
              </div>
            </div>
            <div className="admin-item-body">
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--admin-gold)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: 4,
                }}
              >
                {project.tag}
              </span>
              <h3 className="admin-item-title" style={{ fontSize: 16 }}>
                {project.name}
              </h3>
              <div className="admin-item-actions">
                <button
                  type="button"
                  className="admin-btn-action edit"
                  onClick={() => openEditModal(project)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    edit
                  </span>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-btn-action delete"
                  onClick={() => openDeleteModal(project)}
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

      {/* Create / Edit Project Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {modalMode === 'create' ? 'Add New Project' : `Update "${activeItem?.name}"`}
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label">Project / Movie Title</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Raja Shivaji"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Release Year</label>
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
                  <label className="admin-form-label">Genre / Tag</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Historical Action / Epic"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    required
                  />
                </div>

                {/* Poster Image upload or URL */}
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
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {modalMode === 'create' ? 'Add Project' : 'Save Changes'}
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
                Remove Project
              </h3>
              <button type="button" className="admin-modal-close" onClick={closeModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: 'var(--admin-text-main)', fontSize: 14, lineHeight: 1.6 }}>
                Are you sure you want to remove <strong>"{activeItem?.name}"</strong> from projects? It will be removed from the public filmography posters grid and table.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="admin-btn-danger" onClick={handleDelete}>
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
