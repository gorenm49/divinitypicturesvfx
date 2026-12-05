import { createContext, useState, useEffect, useRef } from 'react';
import {
  initialServices,
  initialProjects,
  initialRecommendations,
  initialShowreels,
  initialHeroVideos,
  initialAdminUsers,
} from '../data/initialData';
import { api } from '../services/api';

export const DataContext = createContext(null);

const STORAGE_KEYS = {
  SERVICES: 'divinity_services_v1',
  PROJECTS: 'divinity_projects_v1',
  RECOMMENDATIONS: 'divinity_recommendations_v1',
  SHOWREELS: 'divinity_showreels_v1',
  HERO_VIDEOS: 'divinity_hero_videos_v1',
  USERS: 'divinity_admin_users_v1',
  SESSION: 'divinity_admin_session_v1',
};

// Safe JSON parser helper
function getStoredItem(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (err) {
    console.warn(`Error reading localStorage for key ${key}:`, err);
    return fallback;
  }
}

function setStoredItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving localStorage for key ${key}:`, err);
  }
}

const initialProjectImageMap = Object.fromEntries(initialProjects.map((p) => [p.id, p.image]));
const initialRecImageMap = Object.fromEntries(initialRecommendations.map((r) => [r.id, r.image]));
const initialShowreelImageMap = Object.fromEntries(initialShowreels.map((s) => [s.id, s.image]));

function isValidImageUrl(url) {
  return typeof url === 'string' && (url.startsWith('/') || url.startsWith('http') || url.startsWith('data:'));
}

function normalizeProject(p) {
  const isLocalAssetRef = typeof p.image === 'string' && p.image.startsWith('/src/assets/');
  return {
    ...p,
    image: !isLocalAssetRef && isValidImageUrl(p.image) ? p.image : (initialProjectImageMap[p.id] || p.image),
  };
}

const initialRecMetaMap = Object.fromEntries(
  initialRecommendations.map((r) => [
    r.id,
    {
      modal_heading: r.modal_heading || '',
      modal_body: r.modal_body || '',
      modal_footer: r.modal_footer || '',
    },
  ])
);

function normalizeRecommendation(r) {
  const defaults = initialRecMetaMap[r.id] || {};
  return {
    ...r,
    image: isValidImageUrl(r.image) ? r.image : (initialRecImageMap[r.id] || r.image),
    modal_heading: r.modal_heading !== undefined && r.modal_heading !== '' ? r.modal_heading : (defaults.modal_heading || ''),
    modal_body: r.modal_body !== undefined && r.modal_body !== '' ? r.modal_body : (defaults.modal_body || ''),
    modal_footer: r.modal_footer !== undefined && r.modal_footer !== '' ? r.modal_footer : (defaults.modal_footer || ''),
  };
}

function normalizeShowreel(sr) {
  const videoId = sr.videoId || sr.video_id || '';
  const youtubeUrl = sr.youtubeUrl || sr.youtube_url || (videoId ? `https://youtu.be/${videoId}` : '');
  const embedUrl =
    sr.embedUrl ||
    sr.embed_url ||
    (videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : '');
  const badgeType = sr.badgeType || sr.badge_type || 'accent';
  const image = isValidImageUrl(sr.image)
    ? sr.image
    : (initialShowreelImageMap[sr.id] || (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : ''));

  return {
    ...sr,
    videoId,
    youtubeUrl,
    embedUrl,
    badgeType,
    image,
  };
}

export function DataProvider({ children }) {
  // State for all dynamic components (normalized to heal any stale localStorage)
  const [services, setServices] = useState(() => getStoredItem(STORAGE_KEYS.SERVICES, initialServices));
  const [projects, setProjects] = useState(() =>
    getStoredItem(STORAGE_KEYS.PROJECTS, initialProjects).map(normalizeProject)
  );
  const [recommendations, setRecommendations] = useState(() =>
    getStoredItem(STORAGE_KEYS.RECOMMENDATIONS, initialRecommendations).map(normalizeRecommendation)
  );
  const [showreels, setShowreels] = useState(() =>
    getStoredItem(STORAGE_KEYS.SHOWREELS, initialShowreels).map(normalizeShowreel)
  );
  const [heroVideos, setHeroVideos] = useState(() => getStoredItem(STORAGE_KEYS.HERO_VIDEOS, initialHeroVideos));

  // Auth & Admin Users State
  const [users, setUsers] = useState(() => getStoredItem(STORAGE_KEYS.USERS, initialAdminUsers));
  const [currentUser, setCurrentUser] = useState(() => getStoredItem(STORAGE_KEYS.SESSION, null));

  // Track in-flight mutations so background focus sync never overwrites active edits
  const pendingMutationsRef = useRef(0);
  const lastMutationAtRef = useRef(0);

  const runMutation = async (fn) => {
    pendingMutationsRef.current += 1;
    try {
      return await fn();
    } finally {
      pendingMutationsRef.current = Math.max(0, pendingMutationsRef.current - 1);
      lastMutationAtRef.current = Date.now();
    }
  };

  // Sync from FastAPI backend on mount and whenever window regains focus
  useEffect(() => {
    let isMounted = true;
    async function syncFromBackend(force = false) {
      if (!force && (pendingMutationsRef.current > 0 || Date.now() - lastMutationAtRef.current < 2500)) {
        return;
      }
      try {
        const [srvRes, projRes, recRes, reelRes, heroRes] = await Promise.all([
          api.services.list(),
          api.projects.list(),
          api.recommendations.list(),
          api.showreels.list(),
          api.heroVideo.list(),
        ]);

        if (!isMounted) return;
        if (!force && (pendingMutationsRef.current > 0 || Date.now() - lastMutationAtRef.current < 2500)) {
          return;
        }

        if (srvRes.ok && Array.isArray(srvRes.data)) {
          setServices(srvRes.data);
        }
        if (projRes.ok && Array.isArray(projRes.data)) {
          setProjects(projRes.data.map(normalizeProject));
        }
        if (recRes.ok && Array.isArray(recRes.data)) {
          setRecommendations(recRes.data.map(normalizeRecommendation));
        }
        if (reelRes.ok && Array.isArray(reelRes.data)) {
          setShowreels(reelRes.data.map(normalizeShowreel));
        }
        if (heroRes.ok && Array.isArray(heroRes.data)) {
          setHeroVideos(heroRes.data.length > 0 ? heroRes.data : initialHeroVideos);
        }
      } catch (err) {
        console.warn('FastAPI backend offline, running in resilient client mode:', err);
      }
    }

    syncFromBackend(true);

    const handleFocus = () => syncFromBackend(false);
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEYS.SERVICES && e.newValue) setServices(JSON.parse(e.newValue));
      if (e.key === STORAGE_KEYS.PROJECTS && e.newValue) setProjects(JSON.parse(e.newValue).map(normalizeProject));
      if (e.key === STORAGE_KEYS.RECOMMENDATIONS && e.newValue) setRecommendations(JSON.parse(e.newValue).map(normalizeRecommendation));
      if (e.key === STORAGE_KEYS.SHOWREELS && e.newValue) setShowreels(JSON.parse(e.newValue).map(normalizeShowreel));
      if (e.key === STORAGE_KEYS.HERO_VIDEOS && e.newValue) setHeroVideos(JSON.parse(e.newValue));
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);
    return () => {
      isMounted = false;
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Sync state to localStorage on changes
  useEffect(() => {
    setStoredItem(STORAGE_KEYS.SERVICES, services);
  }, [services]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.PROJECTS, projects);
  }, [projects]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.RECOMMENDATIONS, recommendations);
  }, [recommendations]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.SHOWREELS, showreels);
  }, [showreels]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.HERO_VIDEOS, heroVideos);
  }, [heroVideos]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      setStoredItem(STORAGE_KEYS.SESSION, currentUser);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  }, [currentUser]);

  /* ========================================================
     SERVICES CRUD OPERATIONS
     ======================================================== */
  const addService = async (serviceData) => {
    const newService = {
      id: `srv-${Date.now()}`,
      icon: serviceData.icon || 'auto_awesome',
      title: serviceData.title.trim(),
      desc: serviceData.desc.trim(),
    };
    setServices((prev) => [newService, ...prev]);

    await runMutation(async () => {
      const res = await api.services.create(newService);
      if (res.ok && res.data) {
        setServices((prev) => prev.map((s) => (s.id === newService.id ? res.data : s)));
      } else if (!res.networkError) {
        console.error('Failed to persist service to backend:', res.error);
      }
    });
    return newService;
  };

  const updateService = async (updatedService) => {
    setServices((prev) =>
      prev.map((s) => (s.id === updatedService.id ? { ...s, ...updatedService } : s))
    );

    await runMutation(async () => {
      const res = await api.services.update(updatedService.id, updatedService);
      if (!res.ok && res.status === 404) {
        await api.services.create(updatedService);
      }
    });
  };

  const deleteService = async (id) => {
    setServices((prev) => prev.filter((s) => s.id !== id));

    await runMutation(async () => {
      await api.services.delete(id);
    });
  };

  /* ========================================================
     PROJECTS (FILMOGRAPHY) CRUD OPERATIONS
     ======================================================== */
  const addProject = async (projectData) => {
    const cleanName = (projectData.name || 'Project Poster').trim();
    const newProj = {
      id: projectData.id ? projectData.id.trim().toLowerCase().replace(/\s+/g, '-') : `proj-${Date.now()}`,
      name: cleanName,
      year: projectData.year || `${new Date().getFullYear()}`,
      type: projectData.type || 'Movie',
      tag: projectData.tag !== undefined ? projectData.tag : '',
      image: projectData.image || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80',
    };
    setProjects((prev) => [newProj, ...prev]);

    await runMutation(async () => {
      const res = await api.projects.create(newProj);
      if (res.ok && res.data) {
        const synced = normalizeProject(res.data);
        setProjects((prev) => prev.map((p) => (p.id === newProj.id ? synced : p)));
      } else if (!res.networkError) {
        console.error('Failed to persist project to backend:', res.error);
      }
    });
    return newProj;
  };

  const updateProject = async (updatedProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === updatedProject.id ? { ...p, ...updatedProject } : p))
    );

    await runMutation(async () => {
      const res = await api.projects.update(updatedProject.id, updatedProject);
      if (!res.ok && res.status === 404) {
        await api.projects.create(updatedProject);
      }
    });
  };

  const deleteProject = async (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));

    await runMutation(async () => {
      await api.projects.delete(id);
    });
  };

  /* ========================================================
     RECOMMENDATION CRUD OPERATIONS
     ======================================================== */
  const addRecommendation = async (recData) => {
    const cleanName = (recData.name || 'Recommendation Poster').trim();
    const newRec = {
      id: recData.id ? recData.id.trim().toLowerCase().replace(/\s+/g, '-') : `rec-${Date.now()}`,
      name: cleanName,
      year: recData.year || `${new Date().getFullYear()}`,
      type: recData.type || 'Movie',
      tag: recData.tag !== undefined ? recData.tag : '',
      image: recData.image || 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&auto=format&fit=crop&q=80',
      modal_heading: recData.modal_heading || '',
      modal_body: recData.modal_body || '',
      modal_footer: recData.modal_footer || '',
    };
    setRecommendations((prev) => [newRec, ...prev]);

    await runMutation(async () => {
      const res = await api.recommendations.create(newRec);
      if (res.ok && res.data) {
        const synced = normalizeRecommendation(res.data);
        setRecommendations((prev) => prev.map((r) => (r.id === newRec.id ? synced : r)));
      } else if (!res.networkError) {
        console.error('Failed to persist recommendation to backend:', res.error);
      }
    });
    return newRec;
  };

  const updateRecommendation = async (updatedRec) => {
    setRecommendations((prev) =>
      prev.map((r) => (r.id === updatedRec.id ? { ...r, ...updatedRec } : r))
    );

    await runMutation(async () => {
      const res = await api.recommendations.update(updatedRec.id, updatedRec);
      if (!res.ok && res.status === 404) {
        await api.recommendations.create(updatedRec);
      }
    });
  };

  const deleteRecommendation = async (id) => {
    setRecommendations((prev) => prev.filter((r) => r.id !== id));

    await runMutation(async () => {
      await api.recommendations.delete(id);
    });
  };

  /* ========================================================
     SHOWREELS CRUD OPERATIONS
     ======================================================== */
  const parseYouTubeUrl = (url) => {
    if (!url) return { videoId: '', embedUrl: '' };
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : url;
    return {
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
    };
  };

  const addShowreel = async (reelData) => {
    const { videoId, embedUrl } = parseYouTubeUrl(reelData.youtubeUrl || reelData.videoId);
    const youtubeUrl = reelData.youtubeUrl || `https://youtu.be/${videoId}`;
    const thumbnail =
      reelData.image ||
      (videoId
        ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
        : 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80');

    const newReel = {
      id: reelData.id ? reelData.id.trim().toLowerCase().replace(/\s+/g, '-') : `reel-${Date.now()}`,
      title: reelData.title.trim(),
      duration: reelData.duration || '01:30',
      badge: reelData.badge || 'Showreel',
      badgeType: reelData.badgeType || 'accent',
      videoId,
      youtubeUrl,
      embedUrl,
      image: thumbnail,
    };
    setShowreels((prev) => [newReel, ...prev]);

    await runMutation(async () => {
      const payload = {
        id: newReel.id,
        title: newReel.title,
        duration: newReel.duration,
        badge: newReel.badge,
        badge_type: newReel.badgeType,
        video_id: newReel.videoId,
        youtube_url: newReel.youtubeUrl,
        embed_url: newReel.embedUrl,
        image: newReel.image,
      };
      const res = await api.showreels.create(payload);
      if (res.ok && res.data) {
        const synced = normalizeShowreel(res.data);
        setShowreels((prev) => prev.map((r) => (r.id === newReel.id ? synced : r)));
      }
    });
    return newReel;
  };

  const updateShowreel = async (updatedReel) => {
    const { videoId, embedUrl } = parseYouTubeUrl(updatedReel.youtubeUrl || updatedReel.videoId);
    const youtubeUrl = updatedReel.youtubeUrl || `https://youtu.be/${videoId}`;
    const normalized = {
      ...updatedReel,
      videoId,
      youtubeUrl,
      embedUrl,
    };

    setShowreels((prev) =>
      prev.map((r) => (r.id === normalized.id ? { ...r, ...normalized } : r))
    );

    await runMutation(async () => {
      const payload = {
        title: normalized.title,
        duration: normalized.duration,
        badge: normalized.badge,
        badge_type: normalized.badgeType,
        video_id: normalized.videoId,
        youtube_url: normalized.youtubeUrl,
        embed_url: normalized.embedUrl,
        image: normalized.image,
      };
      const res = await api.showreels.update(normalized.id, payload);
      if (!res.ok && res.status === 404) {
        await api.showreels.create({ id: normalized.id, ...payload });
      }
    });
  };

  const deleteShowreel = async (id) => {
    setShowreels((prev) => prev.filter((r) => r.id !== id));

    await runMutation(async () => {
      await api.showreels.delete(id);
    });
  };

  /* ========================================================
     HERO VIDEO CRUD OPERATIONS
     ======================================================== */
  const addHeroVideo = async (videoData) => {
    const newHero = {
      id: videoData.id || `hero-${Date.now()}`,
      title: (videoData.title || 'Hero Background Clip').trim(),
      video_url: videoData.video_url.trim(),
      is_active: true,
    };

    setHeroVideos((prev) => [
      newHero,
      ...prev.map((v) => ({ ...v, is_active: false })),
    ]);

    await runMutation(async () => {
      const res = await api.heroVideo.create(newHero);
      if (res.ok && res.data) {
        setHeroVideos((prev) => prev.map((v) => (v.id === newHero.id ? res.data : v)));
      }
    });
    return newHero;
  };

  const activateHeroVideo = async (id) => {
    setHeroVideos((prev) =>
      prev.map((v) => ({ ...v, is_active: v.id === id }))
    );
    await runMutation(async () => {
      await api.heroVideo.activate(id);
    });
  };

  const deleteHeroVideo = async (id) => {
    setHeroVideos((prev) => {
      const remaining = prev.filter((v) => v.id !== id);
      if (remaining.length > 0 && !remaining.some((v) => v.is_active)) {
        remaining[0] = { ...remaining[0], is_active: true };
      }
      return remaining;
    });
    await runMutation(async () => {
      await api.heroVideo.delete(id);
    });
  };

  /* ========================================================
     AUTHENTICATION & USER MANAGEMENT (AUTH 2)
     ======================================================== */
  const login = async (email, password) => {
    // 1. Try FastAPI backend login
    try {
      const res = await api.auth.login(email, password);
      if (res.ok && res.data) {
        const sessionUser = {
          ...res.data.user,
          token: res.data.access_token,
          authProvider: 'backend-jwt',
          loginTime: new Date().toISOString(),
        };
        setCurrentUser(sessionUser);
        return { success: true, user: sessionUser };
      }
      if (!res.networkError) {
        return { success: false, message: res.error || 'Invalid email or password.' };
      }
    } catch {
      // network fallback
    }

    // 2. Local fallback if backend is offline
    const trimmedEmail = email.trim().toLowerCase();
    const user = users.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );

    if (!user) {
      return { success: false, message: 'Invalid email or password. Please verify credentials.' };
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'Admin',
      avatar: user.avatar,
      authProvider: 'local',
      token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      loginTime: new Date().toISOString(),
    };

    setCurrentUser(sessionUser);
    return { success: true, user: sessionUser };
  };

  const signup = async ({ name, email, password, role = 'Admin' }) => {
    // 1. Try FastAPI backend signup
    try {
      const res = await api.auth.signup({ name, email, password, role });
      if (res.ok && res.data) {
        const sessionUser = {
          ...res.data.user,
          token: res.data.access_token,
          authProvider: 'backend-jwt',
          loginTime: new Date().toISOString(),
        };
        setCurrentUser(sessionUser);
        setUsers((prev) => [...prev, { ...sessionUser, password }]);
        return { success: true, user: sessionUser };
      }
      if (!res.networkError) {
        return { success: false, message: res.error || 'Failed to create account.' };
      }
    } catch {
      // network fallback
    }

    // 2. Local fallback
    const trimmedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return { success: false, message: 'An account with this email address already exists.' };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: trimmedEmail,
      password: password,
      role,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim())}&backgroundColor=5a3e2b`,
      authProvider: 'local',
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    const sessionUser = {
      ...newUser,
      token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      loginTime: new Date().toISOString(),
    };

    setCurrentUser(sessionUser);
    return { success: true, user: sessionUser };
  };

  const loginWithOAuth2 = async (provider = 'google') => {
    // 1. Try FastAPI backend OAuth2
    try {
      const res = await api.auth.oauth2(provider);
      if (res.ok && res.data) {
        const sessionUser = {
          ...res.data.user,
          token: res.data.access_token,
          authProvider: provider,
          loginTime: new Date().toISOString(),
        };
        setCurrentUser(sessionUser);
        return { success: true, user: sessionUser };
      }
    } catch {
      // fallback
    }

    // 2. Local fallback
    const oauthProfile = {
      id: `oauth-google-${Date.now()}`,
      name: 'Google Verified Admin',
      email: 'admin.oauth@divinitypictures.com',
      role: 'Super Admin',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      authProvider: provider,
      token: `oauth2_bearer_${Date.now()}_${Math.random().toString(36).substr(2, 12)}`,
      loginTime: new Date().toISOString(),
    };

    setUsers((prev) => {
      if (!prev.some((u) => u.email === oauthProfile.email)) {
        return [...prev, { ...oauthProfile, password: '' }];
      }
      return prev;
    });

    setCurrentUser(oauthProfile);
    return { success: true, user: oauthProfile };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetAllToDefaults = async () => {
    try {
      await api.system.reset();
    } catch (e) {
      console.warn('System reset fallback:', e);
    }
    setServices(initialServices);
    setProjects(initialProjects);
    setRecommendations(initialRecommendations);
    setShowreels(initialShowreels);
    localStorage.removeItem(STORAGE_KEYS.SERVICES);
    localStorage.removeItem(STORAGE_KEYS.PROJECTS);
    localStorage.removeItem(STORAGE_KEYS.RECOMMENDATIONS);
    localStorage.removeItem(STORAGE_KEYS.SHOWREELS);
  };

  return (
    <DataContext.Provider
      value={{
        services,
        addService,
        updateService,
        deleteService,

        projects,
        addProject,
        updateProject,
        deleteProject,

        recommendations,
        addRecommendation,
        updateRecommendation,
        deleteRecommendation,

        showreels,
        addShowreel,
        updateShowreel,
        deleteShowreel,

        heroVideos,
        addHeroVideo,
        activateHeroVideo,
        deleteHeroVideo,

        users,
        currentUser,
        login,
        signup,
        loginWithOAuth2,
        logout,

        resetAllToDefaults,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export { useData } from './useData';
