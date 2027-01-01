import { useState } from 'react';
import { Menu, X } from "lucide-react";
import MainNavigation from "../MainNavigation.jsx";
import sunImg from "../../../assets/images/sunny.png";

const Header = () => {
  const [menuOpen, setMenuOpen ] = useState(false);

  const handleToggleMenu = () => {
    setMenuOpen((prev) => !prev);
  }

  const handleCloseMenu = () => {
    setMenuOpen(false);
  }

  return (
    <header className="bg-weather-teal w-full relative">
      <div className="flex items-center justify-between gap-2 px-2 md:gap-0 md:px-4 py-2">
        <div className="flex min-w-0 items-center">
          <img 
            src={ sunImg } 
            alt="Sunny weather" 
            className="w-12 h-12 mr-2 shrink-0 
                      sm:w-16 sm:h-16 2xl:w-20 2xl:h-20 2xl:mr-4 object-contain" />
          <h1 className="bg-weather-teal text-teal-500 
                      text-[clamp(1rem,6vw,1.875rem)] [overflow-wrap:anywhere] 
                      md:text-4xl xl:whitespace-nowrap 2xl:text-5xl">
            <span className="text-amber-400">Weather</span>
            Link
          </h1>
        </div>

        {/* Hamburger Icon */}
        <button 
          type="button" 
          aria-expanded={menuOpen} 
          aria-label={menuOpen ? "Close menu" : "Open menu"} 
          onClick={handleToggleMenu} 
          className="shrink-0 block xl:hidden p-2"
        >
          {menuOpen ? (
            <X className="w-7 h-7 text-white" />
          ) : (
            <Menu className="w-7 h-7 text-white" />
          )}
        </button>

        {/* Desktop Navigation */}
        <div className="hidden xl:block shrink-0">
          <MainNavigation />
        </div>
      </div>
      
      {/* Mobile and tablet navigation */}
      {menuOpen && (
        <div className="xl:hidden px-4 pb-4">
          <MainNavigation 
            isMobile={true} 
            closeMenu={handleCloseMenu} 
          />
        </div>
      )}
  </header>
  )
}

export default Header;