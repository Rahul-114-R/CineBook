import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useCart } from '../../components/Cart/CartContext';
import { useToast } from '../../components/Toast';

export default function FoodCourt() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { items, setQty, subtotal, clear } = useCart();
  const [items2, setItems2] = useState(null);

  useEffect(() => {
    api.get('/food').then(({ data }) => setItems2(data.data.items || []));
  }, []);

  const skip = () => navigate(`/book/checkout/${showId}`);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="section-title">Snack Court 🍿</h1>
          <p className="text-sm text-white/50 mt-1">Pre-order food, ready when you arrive.</p>
        </div>
        <button onClick={skip} className="btn-ghost">
          Skip food →
        </button>
      </div>

      {!items2 ? (
        <LoadingScreen />
      ) : items2.length === 0 ? (
        <button onClick={skip} className="btn-primary">
          Continue to payment →
        </button>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items2.map((item) => {
            const inCart = items.find((x) => x.food_item_id === item.food_item_id);
            return (
              <div
                key={item.food_item_id}
                className="card p-5 flex flex-col gap-3 hover:border-cine-gold/30 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">{item.name}</h3>
                    <p className="text-xs text-white/40 mt-0.5">{item.description}</p>
                  </div>
                  <span className="text-[28px]">{item.icon || '🍿'}</span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <span className="text-lg font-bold text-cine-gold">₹{item.price}</span>
                  {inCart ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQty(item.food_item_id, inCart.qty - 1)}
                        className="btn-dark !px-3 !py-1"
                        disabled={!item.is_available}
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-bold text-white">{inCart.qty}</span>
                      <button
                        onClick={() => setQty(item.food_item_id, inCart.qty + 1)}
                        className="btn-primary !px-3 !py-1"
                        disabled={!item.is_available}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(item)}
                      className="btn-ghost !px-4 !py-1.5 !text-xs"
                      disabled={!item.is_available}
                    >
                      {item.is_available ? 'Add' : 'Sold out'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky bar */}
      <div className="sticky bottom-4 mt-6 rounded-2xl border border-white/10 bg-midnight-900/90 p-4 backdrop-blur-lg shadow-deep">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-sm text-white/40">Snacks subtotal</span>
            <div className="text-xl font-bold text-cine-gold">₹{subtotal.toFixed(2)}</div>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button onClick={clear} className="btn-ghost !py-2">
                Clear
              </button>
            )}
            <Link to={`/book/seats/${showId}`} className="btn-ghost">
              ← Back
            </Link>
            <button onClick={skip} className="btn-primary">
              Choose seats & pay →
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  function addToCart(item) {
    setQty(item.food_item_id, 1);
    toast.success(`${item.name} added`);
  }
}