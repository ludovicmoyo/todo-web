import { useEffect, useState } from 'react';

/**
 * Retourne une version « retardée » de `value` : elle n'est mise à jour
 * qu'après `delay` millisecondes sans changement. Utile pour éviter de
 * déclencher une requête à chaque frappe dans le champ de recherche.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
