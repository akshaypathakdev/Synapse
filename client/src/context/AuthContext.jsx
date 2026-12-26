import { createContext, useEffect, useMemo, useState } from "react";

import { authService } from "../features/auth/services/auth.service";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        // First, try using the existing access token.
        const response = await authService.getCurrentUser();

        setUser(response.data);
      } catch {
        try {
          // Access token may have expired. Try refreshing it.
          await authService.refreshToken();

          // Fetch the authenticated user using the new access token.
          const response = await authService.getCurrentUser();

          setUser(response.data);
        } catch {
          // Both authentication attempts failed.
          setUser(null);
        }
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
