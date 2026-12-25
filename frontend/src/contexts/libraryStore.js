// Cung cấp context và hàm đọc thư viện sản phẩm của người dùng.
import { createContext, useContext } from 'react';

export const LibraryContext = createContext(null);

export function useLibrary() {
  return useContext(LibraryContext);
}
