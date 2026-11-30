import { useState, useEffect } from 'react';
import { DataProvider } from './context/DataContext';
import LoadingScreen from './components/LoadingScreen';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Projects from './components/Projects';
import Recommendation from './components/Recommendation';
import Showreels from './components/Showreels';
import Awards from './components/Awards';
import Contact from './components/Contact';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import AdminApp from './admin/AdminApp';

function PublicWebsite({ onNavigateAdmin }) {
  return (
    <>
      <LoadingScreen />
      <Navbar onNavigateAdmin={onNavigateAdmin} />
      <Hero />
      <Services />
      <Projects />
      <Recommendation />
      <Showreels />
      <Awards />
      <Contact />
      <Footer onNavigateAdmin={onNavigateAdmin} />
      <BackToTop />
    </>
  );
}

export default function App() {
  const getIsAdmin = () => {
    const p = window.location.pathname.toLowerCase();
    const h = window.location.hash.toLowerCase();
    return p === '/admin' || p.startsWith('/admin/') || h === '#/admin' || h === '#admin';
  };

  const [isAdmin, setIsAdmin] = useState(getIsAdmin);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdmin(getIsAdmin());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdmin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setIsAdmin(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <DataProvider>
      {isAdmin ? (
        <AdminApp onNavigateHome={navigateToHome} />
      ) : (
        <PublicWebsite onNavigateAdmin={navigateToAdmin} />
      )}
    </DataProvider>
  );
}
