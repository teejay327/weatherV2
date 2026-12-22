import { createContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export const AuthContext = createContext({
  token: null,
  login: () => {},
  logout: () => {},
  isLoggedIn: false,
  isLoading: false
});

export const AuthProvider = ({ children }) => {
  const [token,setToken] = useState(null);
  const [isLoading, setIsLoading ] = useState(true);

  // on login save token to state & localStorage
  const login =  useCallback((newToken) => {
    if (newToken && newToken.split(".").length === 3) {
      localStorage.setItem("token", newToken);
      setToken(newToken);
      // token debug
    console.log("[AuthProvider] login successful, token stored");
    } else {
      console.warn("[AuthProvider] tried to login with malformed token");
    }
  }, []);

  // on logout clear token from state & localStorage
  const logout = useCallback(() => {
    setToken(null);
    localStorage.removeItem("token");
    console.log("[AuthProvider] logged out, token cleared!");
  }, []);

  // Validate stored token on startup
  useEffect(() => {
    const controller = new AbortController();

    const validateToken = async () => {
      setIsLoading(true);

      try {
        const storedToken = localStorage.getItem("token");

        // No existing session
        if (!storedToken) {
          return;
        }

        // Reject malformed tokens
        if (storedToken.split(".").length !== 3) {
          logout();
          return;
        }

        // Verify token with the backend
        const res = await fetch(`${API_BASE}/api/users/validate`, {
          headers: {
            Authorization: `Bearer ${storedToken}`
          },
          signal: controller.signal,
          cache: "no-store"
        });

        // Ignore cancelled or superseded sessions
        if (
          controller.signal.aborted ||
          localStorage.getItem("token") !== storedToken
        ) {
          return;
        }

        // Invalid or expired token
        if (res.status === 401 || res.status === 403) {
          logout();
          toast.error("Session expired. Please log in again.");
          return;
        }

        // Unexpected server response
        if (!res.ok) {
          throw new Error(`Validation failed: ${res.status}`);
        }

        const data = await res.json();

        // Check again after reading the response
        if (
          controller.signal.aborted ||
          localStorage.getItem("token") !== storedToken
        ) {
          return;
        }

        // Confirm a refreshed token was returned
        if (
          typeof data?.token !== "string" ||
          data.token.split(".").length !== 3
        ) {
          throw new Error("Invalid validation response");
        }

        // Restore the verified session
        localStorage.setItem("token", data.token);
        setToken(data.token);

        if (import.meta.env.DEV) console.log("[AuthProvider] Session validated and restored");

      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("[AuthProvider] Session validation failed:", err.message);

        toast.error("Unable to verify your session. Please refresh and try again.");

      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    validateToken();

    // Cancel outstanding validation requests on cleanup
    return () => controller.abort();

  }, [logout]);

  // // validate token on startup
  // useEffect(() => {
  //   setIsLoading(true);
  //   const storedToken = localStorage.getItem('token');
  //   if (!storedToken) {
  //     setIsLoading(false);
  //     console.log('[AuthProvider] no token found on startup - skipping validation');
  //     return;
  //   };

  //   const validateToken = async() => {
  //     try {
  //       const res = await fetch(`${API_BASE}/api/users/validate`, {
  //         headers: {Authorization: `Bearer ${storedToken}`}
  //       });
  //       const data = await res.json();

  //       if (res.ok && data?.token) {
  //         localStorage.setItem('token', data.token);
  //         setToken(data.token);
  //         console.log('[AuthProvider] token validated & refreshed');
  //       } else {
  //         console.warn('[AuthProvider] token invlaid - logging out');
  //         logout()
  //         toast.error('session expired - please log in again');
  //       }
  //     } catch(err) {
  //       console.error('[AuthProvider] token validation error:', err);
  //       logout();
  //       toast.error('session validaion failed - please log in again');
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   validateToken();
  // }, [logout]);

  // silent refresh every 60 mins
  useEffect(() => {
    if (!token) return;

    const interval = setInterval(async() => {
      try {
        const res = await fetch(`${API_BASE}/api/users/validate`, {
          headers: { Authorization: `Bearer ${token}`}
        })
        const data = await res.json();

        if (res.ok && data?.token) {
          localStorage.setItem('token', data.token);
          setToken(data.token);
          console.log('[AuthProvider] token auto-refreshed silently');
        } else {
          console.warn('[AuthProvider] auto-refresh failed - logging out');
          logout();
          toast.error('session expired - please log in again');
        }
      } catch(err) {
        console.error('[AuthProvider] silent refresh error:', err);
      }
    }, 1000 * 60 * 60) // every 60 minutes

    return() => clearInterval(interval);
  }, [token, logout]);

  return (
    <AuthContext.Provider value={{ token, isLoggedIn: !!token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};