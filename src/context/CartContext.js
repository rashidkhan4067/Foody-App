import React, { createContext, useContext, useState } from 'react';
import { useToast } from './ToastContext';
import { placeOrder as dbPlaceOrder } from '../services/db';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState(null); // 'FOODY50' or 'FREEDEL'
  const { showToast } = useToast();
  const { user } = useAuth();

  const DELIVERY_FEE = 3.99;
  const TAX_RATE = 0.08; // 8%

  // ----------------------------------------------------
  // ADD TO CART
  // ----------------------------------------------------
  const addToCart = (item, restId, restName) => {
    // Check if adding item from a different restaurant
    if (restaurantId && restaurantId !== restId) {
      setCartItems([{ ...item, quantity: 1 }]);
      setRestaurantId(restId);
      setRestaurantName(restName);
      setAppliedPromo(null);
      setPromoCode('');
      setDiscountAmount(0);
      showToast(`Started new order from ${restName}!`, 'info');
      return;
    }

    if (!restaurantId) {
      setRestaurantId(restId);
      setRestaurantName(restName);
    }

    const existing = cartItems.find((i) => i.id === item.id);
    if (existing) {
      setCartItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))
      );
      showToast(`Increased quantity of ${item.name}!`, 'success');
    } else {
      setCartItems((prev) => [...prev, { ...item, quantity: 1 }]);
      showToast(`${item.name} added to cart!`, 'success');
    }
  };

  // ----------------------------------------------------
  // REMOVE / DECREASE QUANTITY
  // ----------------------------------------------------
  const removeFromCart = (itemId) => {
    const existing = cartItems.find((i) => i.id === itemId);
    if (!existing) return;

    if (existing.quantity === 1) {
      setCartItems((prev) => {
        const remaining = prev.filter((i) => i.id !== itemId);
        if (remaining.length === 0) {
          // Reset restaurant association when cart is empty
          setRestaurantId(null);
          setRestaurantName(null);
          setAppliedPromo(null);
          setPromoCode('');
          setDiscountAmount(0);
        }
        return remaining;
      });
      showToast(`${existing.name} removed from cart.`, 'info');
    } else {
      setCartItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
      );
      showToast(`Decreased quantity of ${existing.name}.`, 'info');
    }
  };

  // ----------------------------------------------------
  // CLEAR CART
  // ----------------------------------------------------
  const clearCart = () => {
    setCartItems([]);
    setRestaurantId(null);
    setRestaurantName(null);
    setPromoCode('');
    setDiscountAmount(0);
    setAppliedPromo(null);
  };

  // ----------------------------------------------------
  // APPLY PROMO CODE
  // ----------------------------------------------------
  const applyPromo = (code) => {
    const formattedCode = code.toUpperCase().trim();
    if (formattedCode === 'FOODY50') {
      setAppliedPromo('FOODY50');
      setPromoCode(formattedCode);
      showToast('Promo code FOODY50 (50% Off Food) applied!', 'success');
    } else if (formattedCode === 'FREEDEL') {
      setAppliedPromo('FREEDEL');
      setPromoCode(formattedCode);
      showToast('Promo code FREEDEL (Free Delivery) applied!', 'success');
    } else {
      showToast('Invalid promo code.', 'danger');
      setAppliedPromo(null);
      setPromoCode('');
    }
  };

  // ----------------------------------------------------
  // REMOVE PROMO CODE
  // ----------------------------------------------------
  const removePromo = () => {
    setAppliedPromo(null);
    setPromoCode('');
    showToast('Promo code removed.', 'info');
  };

  // ----------------------------------------------------
  // GET CALCULATIONS
  // ----------------------------------------------------
  const getTotals = () => {
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = subtotal * TAX_RATE;
    
    let delivery = DELIVERY_FEE;
    if (appliedPromo === 'FREEDEL') {
      delivery = 0;
    }

    let discount = 0;
    if (appliedPromo === 'FOODY50') {
      discount = subtotal * 0.50;
    }

    const total = subtotal + tax + delivery - discount;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      deliveryFee: parseFloat(delivery.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      total: parseFloat(Math.max(0, total).toFixed(2)),
      itemCount: cartItems.reduce((acc, item) => acc + item.quantity, 0),
    };
  };

  // ----------------------------------------------------
  // CHECKOUT / PLACE ORDER
  // ----------------------------------------------------
  const checkout = async (address) => {
    if (!user) {
      showToast('Please log in to place an order.', 'danger');
      return null;
    }

    if (cartItems.length === 0) {
      showToast('Your cart is empty.', 'danger');
      return null;
    }

    const totals = getTotals();
    const orderDetails = {
      restaurantId,
      restaurantName,
      items: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      subtotal: totals.subtotal,
      tax: totals.tax,
      deliveryFee: totals.deliveryFee,
      discount: totals.discount,
      total: totals.total,
      deliveryAddress: address,
    };

    try {
      const createdOrder = await dbPlaceOrder(user.uid, orderDetails);
      clearCart();
      showToast('Order placed successfully!', 'success');
      return createdOrder;
    } catch (e) {
      showToast('Failed to place order. Try again.', 'danger');
      console.error('Checkout error:', e);
      throw e;
    }
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      restaurantId,
      restaurantName,
      promoCode,
      appliedPromo,
      addToCart,
      removeFromCart,
      clearCart,
      applyPromo,
      removePromo,
      getTotals,
      checkout,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
export default CartContext;
