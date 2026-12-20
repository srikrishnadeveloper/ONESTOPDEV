
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* WCAG 2.4.1: keyboard users must not tab through the whole navbar per page */}
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      
      <main id="main-content" tabIndex={-1} className="flex-1 transition-all duration-300">
        {children}
      </main>
      
      <Footer />
    </div>
  );
};

export default MainLayout;
