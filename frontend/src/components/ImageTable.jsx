import { formatDate, formatSize } from '../utils/format.js';
import { withBackendOrigin } from '../services/api.js';

export default function ImageTable({
  images,
  categories,
  selected,
  onToggleSelect,
  onDelete,
  onPreview,
  filters,
  setFilters,
  onDeleteSelected
}) {
  const allSelected = images.length > 0 && selected.length === images.length;

  return (
    <section className="panel table-panel">
      <header className="panel-header spaced">
        <div className="table-header-info">
          <h2>Dataset Browser</h2>
          <p>{selected.length} selected of {images.length} visible images</p>
        </div>
        <button type="button" className="danger" onClick={onDeleteSelected} disabled={!selected.length}>
          Bulk Delete ({selected.length})
        </button>
      </header>

      <div className="toolbar">
        <input
          placeholder="Search by filename, category, tags"
          value={filters.q}
          onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value }))}
        />

        <select value={filters.categoryId} onChange={(e) => setFilters((prev) => ({ ...prev, categoryId: e.target.value }))}>
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>

        <select value={filters.sort} onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
          <option value="category">Category</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>
                <input
                  className="select-checkbox"
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    images.forEach((img) => onToggleSelect(img.id, checked));
                  }}
                />
              </th>
              <th>Preview</th>
              <th>Filename</th>
              <th>Category</th>
              <th>Size</th>
              <th>Added</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {images.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="table-empty">
                    <h3>No images found</h3>
                    <p>Try changing search/filter options or upload new files in Upload & Categories.</p>
                  </div>
                </td>
              </tr>
            ) : images.map((image) => (
              <tr key={image.id}>
                <td>
                  <input
                    className="select-checkbox"
                    type="checkbox"
                    checked={selected.includes(image.id)}
                    onChange={(e) => onToggleSelect(image.id, e.target.checked)}
                  />
                </td>
                <td>
                  <img src={withBackendOrigin(image.publicUrl)} alt={image.filename} className="thumb" />
                </td>
                <td>{image.filename}</td>
                <td>{image.categoryName}</td>
                <td>{formatSize(image.size)}</td>
                <td>{formatDate(image.createdAt)}</td>
                <td>
                  <div className="row-actions">
                    <button type="button" onClick={() => onPreview(image)}>View</button>
                    <button type="button" className="danger" onClick={() => onDelete(image.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
