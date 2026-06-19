import { GlobalContext } from "./GlobalContext";

interface GlobalProviderProps {
    children: React.ReactNode;
}

export const GlobalProvider = ( {children}: GlobalProviderProps ) => {
    const dirname = 'https://localhost:1001';

    return (
        <GlobalContext.Provider value={{dirname}}>
            {children}
        </GlobalContext.Provider>
    )
}