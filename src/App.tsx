import { lazy, Suspense, useEffect, useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { ContentProvider, useContent } from '@/context/ContentContext';
import Navbar from './sections/Navbar';
import Menu from './sections/Menu';
import About from './sections/About';
import Gallery from './sections/Gallery';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import FlyingBirds from './sections/FlyingBirds';

const AdminApp = lazy(() => import('./admin/AdminApp'));

const isAdminHash = () => typeof window !== 'undefined' && window.location.hash === '#admin';

function PreviewBanner() {
  const { isPreview } = useContent();
  if (!isPreview) return null;
  return (
    <div className="fixed top-0 inset-x-0 z-[60] bg-amber-400 text-amber-950 text-center text-sm font-medium py-1">
      Vista previa del borrador — estos cambios aún no están publicados
    </div>
  );
}

function PublicSite() {
  return (
    <ContentProvider>
      <div className="min-h-screen">
        <PreviewBanner />
        <FlyingBirds />
        <Navbar />
        <main className="relative z-10">
          <Menu />
          <About />
          <Gallery />
          <Contact />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
        <Toaster position="top-center" richColors />
      </div>
    </ContentProvider>
  );
}

function App() {
  const [isAdmin, setIsAdmin] = useState(isAdminHash);

  useEffect(() => {
    const onHashChange = () => setIsAdmin(isAdminHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (isAdmin) {
    return (
      <Suspense fallback={<div className="p-10 text-center text-ocean-700">Cargando panel…</div>}>
        <AdminApp />
        <Toaster position="top-center" richColors />
      </Suspense>
    );
  }

  return <PublicSite />;
}

export default App;
