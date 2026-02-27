import { withBackendOrigin } from '../services/api.js';
import { formatDate, formatSize } from '../utils/format.js';

export default function LightboxModal({ image, onClose }) {
  if (!image) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <article className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close" type="button" onClick={onClose}>x</button>
        <img src={withBackendOrigin(image.publicUrl)} alt={image.filename} className="modal-image" />
        <div className="meta">
          <h3>{image.filename}</h3>
          <p><strong>Category:</strong> {image.categoryName}</p>
          <p><strong>Size:</strong> {formatSize(image.size)}</p>
          <p><strong>Date:</strong> {formatDate(image.createdAt)}</p>
          <p><strong>Tags:</strong> {(image.tags || []).join(', ') || '-'}</p>
        </div>
      </article>
    </div>
  );
}
