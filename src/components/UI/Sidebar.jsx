
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import axios from "axios";
import SaveLocation from "../SaveLocation.jsx";
import { useAuth } from "../shared/hooks/use-auth.jsx";
import MiniNightMap from "../maps/MiniNightMap.jsx";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const Sidebar = () => {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [recentLocations, setRecentLocations] = useState([]);
  const isExpanded = isOpen || isHovered;
  
  const fetchRecentLocations = async () => {
    if (!token) return;

    try {
      const response = await axios.get(
        `${API_BASE}/api/locations/recent`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setRecentLocations(response.data);

    } catch (error) {
      console.error(
        "Failed to fetch recent locations:",
        error.response?.data || error.message
      );
    }
  };

  useEffect(() => {
    fetchRecentLocations();
  }, [token]);

  const handleToggle = () => {
    if (isExpanded) {
      setIsOpen(false);
      setIsHovered(false);
    } else {
      setIsOpen(true);
    }
  };

  return (
    <div className="hidden md:block relative shrink-0 w-12 xl:w-72 z-20">

      <aside
        className={`
          absolute inset-y-0 left-0
          bg-stone-800 text-stone-300
          rounded-r-md overflow-hidden
          transition-[width] duration-300 ease-in-out
          ${isExpanded ? "w-72 shadow-xl" : "w-12"}
          xl:relative xl:w-72 xl:h-full xl:shadow-none
        `}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsOpen(false);
            setIsHovered(false);
            event.currentTarget
              .querySelector("button")
              ?.focus();
          }
        }}
      >

        {/* Intermediate screen sidebar toggle */}
        <div className="flex justify-start px-2 py-3 xl:hidden">
          <button
            type="button"
            aria-label={
              isExpanded
                ? "Collapse saved locations"
                : "Expand saved locations"
            }
            aria-expanded={isExpanded}
            aria-controls="saved-locations-panel"
            onClick={handleToggle}
            className="flex items-center justify-center
                       w-8 h-10 rounded-md
                       text-amber-400 hover:bg-stone-700"
          >
            {isExpanded ? (
              <ChevronLeft size={24} />
            ) : (
              <ChevronRight size={24} />
            )}
          </button>
        </div>

        {/* Collapsed sidebar label */}
        {!isExpanded && (
          <div className="xl:hidden flex justify-center pt-4">
            <span className="[writing-mode:vertical-rl]
                             text-sm font-semibold
                             tracking-wide">
              Saved locations
            </span>
          </div>
        )}

        {/* Expanded sidebar content */}
        <div
          id="saved-locations-panel"
          className={`
            w-72 px-2 pb-4 xl:pt-4
            transition-opacity duration-300
            ${isExpanded
              ? "visible opacity-100"
              : "invisible opacity-0"}
            xl:visible xl:opacity-100
          `}
        >

          <h2 className="text-lg font-bold mb-4">
            Saved locations
          </h2>

          <SaveLocation
            onLocationSaved={fetchRecentLocations}
          />
          <div className="mt-4">
            {recentLocations.length > 0 ? (
              <ul className="space-y-2">
                {recentLocations.map((loc) => (

                  <li
                    key={loc._id}
                    className="p-2 bg-stone-700 rounded-md"
                  >

                    <div className="font-semibold">
                      {loc.location}
                    </div>
                    {Number.isFinite(loc.lat) &&
                      Number.isFinite(loc.lon) && (
                      <div className="text-xs text-stone-400">
                        Lat: {loc.lat.toFixed(1)},
                        Lon: {loc.lon.toFixed(1)}
                      </div>
                    )}

                    {loc.weather && (
                      <div className="text-sm mt-1 italic">
                        {loc.weather.summary} -
                        {" "}{loc.weather.temp}°C
                      </div>
                    )}

                    {/* Mini map for each location */}
                    {Number.isFinite(loc.lat) &&
                      Number.isFinite(loc.lon) && (
                      <div className="mt-2">
                        <MiniNightMap
                          location={{
                            lat: loc.lat,
                            lon: loc.lon
                          }}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm">
                No saved locations exist
              </p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default Sidebar;