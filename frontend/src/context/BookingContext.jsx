import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import api from '../services/api';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [show, setShow] = useState(null);
  const [movie, setMovie] = useState(null);
  const [theatre, setTheatre] = useState(null);
  const [seats, setSeats] = useState([]);
  const [food, setFood] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [booking, setBooking] = useState(null);

  const summary = useMemo(() => {
    const ticketSubtotal = (show?.selectedSeats ?? []).reduce((sum, s) => sum + s.price, 0);
    const convenienceFee = 25 * (show?.selectedSeats?.length ?? 0);
    const foodSubtotal = food.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = coupon ? coupon.discountAmount : 0;
    const tax = Math.round(((ticketSubtotal + foodSubtotal + convenienceFee - discount) * 0.18) * 100) / 100;
    const total = Math.round((ticketSubtotal + foodSubtotal + convenienceFee + tax - discount) * 100) / 100;
    return { ticketSubtotal, convenienceFee, foodSubtotal, discount, tax, total };
  }, [show, food, coupon]);

  const reset = useCallback(() => {
    setShow(null);
    setMovie(null);
    setTheatre(null);
    setSeats([]);
    setFood([]);
    setCoupon(null);
    setPaymentMethod('UPI');
    setBooking(null);
  }, []);

  const value = useMemo(
    () => ({
      show, movie, theatre, seats, food, coupon, paymentMethod, booking, summary,
      setShow, setMovie, setTheatre, setSeats, setFood, setCoupon, setPaymentMethod, setBooking,
      reset,
    }),
    [show, movie, theatre, seats, food, coupon, paymentMethod, booking, summary, reset]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export const useBooking = () => useContext(BookingContext);