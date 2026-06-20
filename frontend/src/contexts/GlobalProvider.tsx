import React from "react";
import { GlobalContext } from "./GlobalContext";

interface GlobalProviderProps {
  children: React.ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProviderProps) => {
  const dirname = "https://localhost:1001";
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(
    null,
  );

  const verifySession = React.useCallback(async () => {
    try {
      const response = await fetch(`${dirname}/user/verify-session`, {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        setIsAuthenticated(true);
      } else {
          setIsAuthenticated(false);
      }
    } catch {
      setIsAuthenticated(false);
    }
  }, [dirname]);

  React.useEffect(() => {
    const authenticate = async () => {
      await verifySession();
    };
    authenticate();
  }, [verifySession]);

  return (
    <GlobalContext.Provider
      value={{ dirname, isAuthenticated, setIsAuthenticated, verifySession }}
    >
      {children}
    </GlobalContext.Provider>
  );
};
