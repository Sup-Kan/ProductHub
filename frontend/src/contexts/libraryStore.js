import { createContext, useContext } from 'react';

export const LibraryContext = createContext(null);

export function useLibrary() {
  return useContext(LibraryContext);
}
