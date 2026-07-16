import { useEffect, useState } from 'react';

/**
 * Devuelve una versión "debounced" de un valor: solo se actualiza
 * después de que pase `delayMs` sin que el valor original cambie.
 * Útil para inputs de búsqueda que filtran listas en el cliente.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export default useDebouncedValue;
