# ai4see X-Ray Dataset Manager

Full-stack implementation of the ai4see web development assignment using:
- Frontend: React + Vite (JavaScript)
- Backend: Node.js + Express

## Features Implemented

### Core (Required)
- Display images in a clean table/grid-like browser with category info
- Add new images with drag-and-drop and file picker upload
- Delete individual images with confirmation
- Create, rename, and delete image categories
- Statistics dashboard:
  - Total images
  - Count per category
  - Recently added images

### Intermediate (Expected)
- Search and filter images by filename, category, and tags
- Sort images by name, date, and category
- Pie + Bar chart for category distribution
- Bulk select + bulk delete images
- Image preview modal (lightbox) with metadata

### Bonus
- Responsive design (desktop/tablet/mobile)
- Dark/light mode toggle
- Upload progress indicator
- Data persistence via JSON store on backend (survives browser refresh)

## Project Structure

- `/Users/sunayrevad/Desktop/wpproject/backend` - Express API + file uploads + JSON persistence
- `/Users/sunayrevad/Desktop/wpproject/frontend` - React app

## Backend Setup

```bash
cd /Users/sunayrevad/Desktop/wpproject/backend
npm install
npm run dev
```

Backend runs on `http://localhost:4000`.

## Frontend Setup

```bash
cd /Users/sunayrevad/Desktop/wpproject/frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

If needed, set API URL:

```bash
# /Users/sunayrevad/Desktop/wpproject/frontend/.env
VITE_API_URL=http://localhost:4000/api
```

## API Endpoints

- `GET /api/health`
- `GET /api/categories`
- `POST /api/categories`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`
- `GET /api/images?q=&categoryId=&sort=`
- `POST /api/images` (multipart key: `images`, supports multiple files)
- `DELETE /api/images/:id`
- `POST /api/images/bulk-delete`
- `GET /api/stats`

## Notes

- Uploaded files are stored under:
  - `/Users/sunayrevad/Desktop/wpproject/backend/src/uploads`
- Metadata store:
  - `/Users/sunayrevad/Desktop/wpproject/backend/src/data/db.json`
- This implementation uses an Express JSON+filesystem store (no external DB needed).
