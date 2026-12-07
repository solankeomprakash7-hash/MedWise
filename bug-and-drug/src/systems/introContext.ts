import { createContext, useContext } from 'react';

/** True while the launch animation still covers the app: screens skip their own entrance then. */
export const IntroContext = createContext(false);
export const useUnderIntro = () => useContext(IntroContext);
