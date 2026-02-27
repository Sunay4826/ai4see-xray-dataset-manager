import { useEffect, useState } from 'react';

export default function CategoryManager({ categories, onCreate, onRename, onDelete }) {
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  useEffect(() => {
    if (!categories.some((category) => category.id === editingId)) {
      setEditingId('');
      setEditingName('');
    }
    if (!categories.some((category) => category.id === confirmDeleteId)) {
      setConfirmDeleteId('');
    }
  }, [categories, editingId, confirmDeleteId]);

  return (
    <section className="panel category-panel">
      <header className="panel-header">
        <h2>Category Manager</h2>
      </header>

      <form
        className="inline-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newCategory.trim()) return;
          await onCreate(newCategory.trim());
          setNewCategory('');
        }}
      >
        <input
          placeholder="Add a category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <ul className="category-list">
        {categories.map((category) => (
          <li key={category.id}>
            {editingId === category.id ? (
              <form
                className="category-edit-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const next = editingName.trim();
                  if (!next || next === category.name) {
                    setEditingId('');
                    setEditingName('');
                    return;
                  }
                  await onRename(category.id, next);
                  setEditingId('');
                  setEditingName('');
                }}
              >
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  autoFocus
                />
                <button type="submit">Save</button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId('');
                    setEditingName('');
                  }}
                >
                  Cancel
                </button>
              </form>
            ) : (
              <span>{category.name}</span>
            )}
            <div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(category.id);
                  setEditingName(category.name);
                }}
              >
                Rename
              </button>
              <button
                type="button"
                className="danger"
                onClick={async () => {
                  if (confirmDeleteId !== category.id) {
                    setConfirmDeleteId(category.id);
                    return;
                  }
                  await onDelete(category.id);
                  setConfirmDeleteId('');
                }}
              >
                {confirmDeleteId === category.id ? 'Confirm Delete' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
