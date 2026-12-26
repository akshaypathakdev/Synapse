import { createContext, useEffect, useMemo, useState } from "react";

import { authService } from "../features/auth/services/auth.service.js";
import { setAuthFailureHandler } from "../features/auth/services/auth-events.js";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Register a handler for failed token refreshes.
  useEffect(() => {
    setAuthFailureHandler(() => {
      setUser(null);
    });

    return () => setAuthFailureHandler(null);
  }, []);

  // Restore the user's session when the application starts.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await authService.getCurrentUser();

        setUser(response.data.data);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isLoading,
      isAuthenticated: Boolean(user),
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
