import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ui/styles.css';

const root = document.getElementById('root')!;
const q = new URLSearchParams(location.search);

if (import.meta.env.DEV && q.has('gallery')) {
  void import('./render/gallery').then((m) => m.mountGallery(root, q));
} else if (import.meta.env.DEV && q.has('fxlab')) {
  void import('./render/fxlab').then((m) => m.mountFxLab(root));
} else {
  void import('./ui/boot').then(({ boot, App }) => {
    boot(q);
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
}
