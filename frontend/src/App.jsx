import { useEffect, useMemo, useState } from 'react';
import UploadPanel from './components/UploadPanel.jsx';
import CategoryManager from './components/CategoryManager.jsx';
import ImageTable from './components/ImageTable.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import RecentList from './components/RecentList.jsx';
import LightboxModal from './components/LightboxModal.jsx';
import { api } from './services/api.js';

const THEME_KEY = 'ai4see-theme';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [stats, setStats] = useState(null);
  const [selected, setSelected] = useState([]);
  const [filters, setFilters] = useState({ q: '', categoryId: 'all', sort: 'newest' });
  const [previewImage, setPreviewImage] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem(THEME_KEY) || 'light');
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState('overview');

  const recent = useMemo(() => stats?.recentlyAdded || [], [stats]);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [categoriesData, imagesData, statsData] = await Promise.all([
        api.getCategories(),
        api.getImages(filters),
        api.getStats()
      ]);
      setCategories(categoriesData);
      setImages(imagesData);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q, filters.categoryId, filters.sort]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const runAction = async (action) => {
    setError('');
    try {
      await action();
      setSelected([]);
      await fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="layout">
      <header className="hero">
        <div>
          <p className="eyebrow">ai4see Technical Assignment</p>
          <h1>X-Ray Dataset Manager</h1>
          <p>Manage X-ray datasets by category, keep metadata organized, and track dataset distribution in real time.</p>
          <div className="hero-metrics">
            <article>
              <span>Total Images</span>
              <strong>{stats?.totalImages ?? 0}</strong>
            </article>
            <article>
              <span>Categories</span>
              <strong>{stats?.totalCategories ?? 0}</strong>
            </article>
            <article>
              <span>Recent Uploads</span>
              <strong>{stats?.recentlyAdded?.length ?? 0}</strong>
            </article>
          </div>
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        >
          Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
        </button>
      </header>

      <nav className="view-nav">
        <button type="button" className={activeView === 'overview' ? 'active' : ''} onClick={() => setActiveView('overview')}>
          Overview
        </button>
        <button type="button" className={activeView === 'dataset' ? 'active' : ''} onClick={() => setActiveView('dataset')}>
          Dataset Browser
        </button>
        <button type="button" className={activeView === 'manage' ? 'active' : ''} onClick={() => setActiveView('manage')}>
          Upload & Categories
        </button>
      </nav>

      {error && <p className="error-banner">{error}</p>}
      {loading && <p className="info-banner">Loading data...</p>}
      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="progress-wrap">
          <div className="progress-bar" style={{ width: `${uploadProgress}%` }} />
          <span>{uploadProgress}%</span>
        </div>
      )}

      {activeView === 'overview' && (
        <>
          <StatsPanel stats={stats} />
          <RecentList items={recent} />
        </>
      )}

      {activeView === 'dataset' && (
        <ImageTable
          images={images}
          categories={categories}
          selected={selected}
          filters={filters}
          setFilters={setFilters}
          onToggleSelect={(id, checked) => {
            setSelected((prev) => {
              if (checked) return Array.from(new Set([...prev, id]));
              return prev.filter((item) => item !== id);
            });
          }}
          onPreview={setPreviewImage}
          onDelete={(id) => runAction(async () => {
            const confirmed = confirm('Delete this image?');
            if (!confirmed) return;
            await api.deleteImage(id);
          })}
          onDeleteSelected={() => runAction(async () => {
            if (!selected.length) return;
            const confirmed = confirm(`Delete ${selected.length} selected images?`);
            if (!confirmed) return;
            await api.bulkDeleteImages(selected);
          })}
        />
      )}

      {activeView === 'manage' && (
        <section className="top-grid">
          <UploadPanel
            categories={categories}
            onUpload={(formData) => runAction(async () => {
              setUploadProgress(0);
              await api.uploadImages(formData, setUploadProgress);
              setUploadProgress(100);
              setTimeout(() => setUploadProgress(0), 500);
            })}
          />

          <CategoryManager
            categories={categories}
            onCreate={(name) => runAction(() => api.createCategory(name))}
            onRename={(id, name) => runAction(() => api.renameCategory(id, name))}
            onDelete={(id) => runAction(() => api.deleteCategory(id))}
          />
        </section>
      )}

      <LightboxModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </main>
  );
}
