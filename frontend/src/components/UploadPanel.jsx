import { useEffect, useMemo, useRef, useState } from 'react';

export default function UploadPanel({ categories, onUpload }) {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.id || '');
  const [tags, setTags] = useState('xray');
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const hasFiles = files.length > 0;
  const fileSummary = useMemo(() => files.map((f) => f.name).join(', '), [files]);

  useEffect(() => {
    if (!categories.length) return;
    const exists = categories.some((category) => category.id === selectedCategory);
    if (!exists) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  const syncFiles = (fileList) => {
    if (!fileList?.length) return;
    setFiles(Array.from(fileList));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!hasFiles || !selectedCategory) return;

    const form = new FormData();
    files.forEach((file) => form.append('images', file));
    form.append('categoryId', selectedCategory);
    form.append('tags', tags);
    await onUpload(form);
    setFiles([]);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <section className="panel upload-panel">
      <header className="panel-header">
        <h2>Upload Images</h2>
      </header>

      <form onSubmit={handleSubmit} className="upload-form">
        <div>
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tags">Tags (comma separated)</label>
          <input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="xray, pa-view"
          />
        </div>

        <div
          className={`dropzone ${dragging ? 'active' : ''}`}
          onDragEnter={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            syncFiles(e.dataTransfer.files);
          }}
        >
          <p>Drag and drop files here, or use file browser</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => syncFiles(e.target.files)}
          />
          <small>{hasFiles ? fileSummary : 'No files selected yet'}</small>
        </div>

        <button type="submit" disabled={!hasFiles || !selectedCategory}>Upload</button>
      </form>
    </section>
  );
}
