import React from 'react';



interface GlobalContextProps {
    dirname: string;
};
export const GlobalContext = React.createContext<GlobalContextProps | null>(null);