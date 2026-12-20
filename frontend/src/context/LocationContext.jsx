import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const LocationContext = createContext(null);

const CITIES_KEY = 'cinebook.city';

export function LocationProvider({ children }) {
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState(null);

  useEffect(() => {
    api
      .get('/theatres/cities')
      .then(({ data }) => {
        const list = data.data.cities.map((c) => c.city);
        setCities(list);
        const saved = localStorage.getItem(CITIES_KEY);
        if (saved && list.includes(saved)) setCity(saved);
        else setCity(list[0] || null);
      })
      .catch(() => {});
  }, []);

  const selectCity = (name) => {
    setCity(name);
    localStorage.setItem(CITIES_KEY, name || '');
  };

  const value = useMemo(
    () => ({ cities, city, setCity: selectCity }),
    [cities, city]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export const useLocationCtx = () => useContext(LocationContext);