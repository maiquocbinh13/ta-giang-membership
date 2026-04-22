import { useState, useEffect } from 'react';
import { CABINS as initialCabins, Cabin } from './constants';

export const useCabins = () => {
  const [cabins, setCabins] = useState<Cabin[]>(() => {
    try {
      const saved = localStorage.getItem('tagiang_cabins');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch(e) {
      console.error("Failed to parse cabins from local storage", e);
    }
    return initialCabins;
  });

  useEffect(() => {
    localStorage.setItem('tagiang_cabins', JSON.stringify(cabins));
  }, [cabins]);

  const addCabin = (cabin: Omit<Cabin, 'id'>) => {
    const newId = cabins.length > 0 ? Math.max(...cabins.map(c => c.id)) + 1 : 1;
    setCabins([...cabins, { ...cabin, id: newId }]);
  };

  const updateCabin = (id: number, updated: Partial<Cabin>) => {
    setCabins(cabins.map(c => c.id === id ? { ...c, ...updated } : c));
  };

  const deleteCabin = (id: number) => {
    setCabins(cabins.filter(c => c.id !== id));
  };

  const resetCabins = () => {
    setCabins(initialCabins);
  };

  return { cabins, addCabin, updateCabin, deleteCabin, resetCabins };
};
