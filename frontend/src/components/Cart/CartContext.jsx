import { createContext, useContext, useEffect, useRef, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../Toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cinebook.cart') || '[]');
    } catch {
      return [];
    }
  });
  const [show, setShow] = useState(false);
  const toast = useToast();

  useEffect(() => {
    localStorage.setItem('cinebook.cart', JSON.stringify(items));
  }, [items]);

  const add = (item) => {
    setItems((prev) => {
      const found = prev.find((x) => x.food_item_id === item.food_item_id);
      if (found) {
        return prev.map((x) =>
          x.food_item_id === item.food_item_id ? { ...x, qty: x.qty + 1 } : x
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
    toast.success(`${item.name} added to your snack tray`);
    setShow(true);
  };

  const setQty = (id, qty) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((x) => x.food_item_id !== id)
        : prev.map((x) => (x.food_item_id === id ? { ...x, qty } : x))
    );
  };

  const clear = () => setItems([]);
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, add, setQty, clear, subtotal, show, setShow }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);