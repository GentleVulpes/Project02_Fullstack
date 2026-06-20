import React from "react";

interface GlobalContextProps {
  dirname: string;
  isAuthenticated: boolean | null;
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean | null>>;
  verifySession?: () => Promise<void>;
}
export const GlobalContext = React.createContext<GlobalContextProps | null>(
  null,
);
