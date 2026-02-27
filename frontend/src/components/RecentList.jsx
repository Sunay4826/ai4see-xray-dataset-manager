import { formatDate } from '../utils/format.js';

export default function RecentList({ items }) {
  return (
    <section className="panel recent-panel">
      <header className="panel-header">
        <h2>Recently Added</h2>
      </header>
      <ul>
        {(items || []).map((image) => (
          <li key={image.id}>
            <span>{image.filename}</span>
            <small>{formatDate(image.createdAt)}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
