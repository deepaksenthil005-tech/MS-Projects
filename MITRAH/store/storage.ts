/**
 * Safe client storage utility for Next.js SSR and client environments
 */
export const createNoopStorage = () => {
  return {
    getItem(_key: string): Promise<string | null> {
      return Promise.resolve(null);
    },
    setItem(_key: string, value: unknown): Promise<unknown> {
      return Promise.resolve(value);
    },
    removeItem(_key: string): Promise<void> {
      return Promise.resolve();
    },
  };
};

export const clientStorage =
  typeof window !== 'undefined'
    ? {
        getItem: (key: string): string | null => {
          try {
            return localStorage.getItem(key);
          } catch {
            return null;
          }
        },
        setItem: (key: string, value: string): void => {
          try {
            localStorage.setItem(key, value);
          } catch {
            // ignore quota errors
          }
        },
        removeItem: (key: string): void => {
          try {
            localStorage.removeItem(key);
          } catch {
            // ignore
          }
        },
        clear: (): void => {
          try {
            localStorage.clear();
          } catch {
            // ignore
          }
        },
      }
    : createNoopStorage();

export default clientStorage;
