import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/use-auth.jsx';
import toast from 'react-hot-toast';

const MainNavigation = ({ isMobile = false, closeMenu }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const activeLink = params.get("show");
  const place = params.get("place") || localStorage.getItem("lastPlace");
  const { token, logout } = useAuth();
  const isLoggedIn = !!token;

  const handleClick = () => {
    if (typeof closeMenu === "function") closeMenu();
  }

  const linkClass = (active = false) => [
    "bg-stone-800 rounded-md py-2 min-h-[44px] inline-flex items-center hover:bg-slate-700",
    isMobile ? "w-full justify-center px-2" : "px-3 2xl:px-4 whitespace-nowrap",
    active ? "text-amber-400" : "text-slate-200 hover:text-yellow-400"
  ].join(" ");

  const navClass = ({ isActive }) => linkClass(isActive);
  const navClassByShow = (showValue) => linkClass(activeLink === showValue);

  return (
    <nav>
      <ul className={isMobile 
          ? "grid grid-cols-2 gap-3" 
          : "flex items-center gap-3 2xl:gap-6"}
        >
        <li>
          <NavLink 
            to="/" 
            className={navClass}
            end 
            onClick={handleClick}
          >
            Home
          </NavLink>
        </li>

        {isLoggedIn && (
          <>
            <li>
              <NavLink 
                to="/search" 
                className={navClass} 
                onClick={handleClick}
              >
                Search
              </NavLink>
            </li>

            <li>
              <NavLink
                to={`/location?place=${place}&show=charts`}
                className={() => navClassByShow("charts")}
                onClick={handleClick}
              >
                Charts
              </NavLink>
            </li>
            <li>
              <NavLink
                to={`/location?place=${place}&show=fivedays`}
                className={() => navClassByShow("fivedays")}
                onClick={handleClick}
              >
                5 Days
              </NavLink>
            </li>
            <li>
              <NavLink
                to={place ? `/tomorrow?place=${encodeURIComponent(place)}` : "/search"}
                className={({ isActive }) => linkClass(Boolean(place) && isActive)}
                onClick={handleClick}
              >
                Tomorrow
              </NavLink>
            </li>
          </>
        )}

        {!isLoggedIn && (  
          <li>
            <NavLink 
              to="/login" 
              className={navClass} 
              onClick={handleClick}
            >
              Login
            </NavLink>
          </li>
        )}

        {isLoggedIn && (
          <li>
            <button
              onClick={() => {
                logout();
                toast("You've been logged out!");
                navigate('/');
                handleClick();
              }}
              className={linkClass()}
            >
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  )
}

export default MainNavigation;