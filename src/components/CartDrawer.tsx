import { useState, useMemo, FormEvent } from 'react';
import { CartItem, Coupon, OrderStage, Order } from '../types';
import { COUPONS, CRUST_INFO, SAUCE_INFO } from '../data';
import { X, Trash2, ShoppingBag, ArrowRight, Ticket, Check, ShieldCheck, MapPin, Phone, User, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerProps {
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (order: Order) => void;
}

export default function CartDrawer({ cart, onClose, onUpdateQuantity, onRemoveItem, onPlaceOrder }: CartDrawerProps) {
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  // Checkout flow state
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'card'
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Computations
  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [cart]);

  const deliveryFee = subtotal > 0 ? 3.99 : 0;

  const discountAmount = useMemo(() => {
    if (!activeCoupon) return 0;
    return (subtotal * activeCoupon.discountPercent) / 100;
  }, [subtotal, activeCoupon]);

  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyCoupon = () => {
    setCouponError('');
    if (!couponCode.trim()) return;

    const matched = COUPONS.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
    if (matched) {
      setActiveCoupon(matched);
      setCouponCode('');
    } else {
      setCouponError('Invalid coupon code!');
    }
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
  };

  // Validate form and trigger parent
  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!customerName.trim()) errors.customerName = 'Name is required';
    if (!address.trim()) errors.address = 'Delivery address is required';
    if (!phone.trim()) errors.phone = 'Phone number is required';
    else if (phone.trim().length < 8) errors.phone = 'Phone must be at least 8 digits';

    if (paymentMethod === 'card') {
      if (!cardNumber.trim()) errors.cardNumber = 'Card number is required';
      if (!cardExpiry.trim()) errors.cardExpiry = 'Expiry date is required';
      if (!cardCvv.trim()) errors.cardCvv = 'CVV is required';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});

    // Create the final Order Object
    const currentOrder: Order = {
      id: `ord-${Date.now().toString().slice(-6)}`,
      customerName: customerName.trim(),
      address: address.trim(),
      phone: phone.trim(),
      items: cart,
      subtotal,
      discount: discountAmount,
      total: finalTotal,
      status: 'received',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      paymentMethod: paymentMethod === 'cash' ? 'Cash on Delivery' : 'Online Credit Card',
      estimatedMinutes: 25 + Math.floor(Math.random() * 15) // 25-40 minutes
    };

    onPlaceOrder(currentOrder);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex justify-end"
    >
      {/* Drawer Overlay handler */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Actual content container */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.35, ease: 'easeOut' }}
        className="relative bg-[#fcfbf7] w-full max-w-lg h-full flex flex-col justify-between shadow-2xl z-10 border-l border-stone-200"
      >
        {/* Drawer Header */}
        <div className="p-6 border-b border-stone-200/80 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-display font-black text-stone-900">
              {isCheckoutMode ? 'Confirm Delivery Details' : 'Your Sourdough Selection'}
            </h3>
            {!isCheckoutMode && cart.length > 0 && (
              <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full">
                {cart.reduce((tot, i) => tot + i.quantity, 0)}
              </span>
            )}
          </div>
          <button 
            id="close-cart-drawer-btn"
            onClick={onClose} 
            className="p-1.5 hover:bg-stone-100 rounded-full text-stone-400 hover:text-stone-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Container body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!isCheckoutMode ? (
            /* Cart Items mode */
            cart.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-stone-100">
                  <ShoppingBag className="w-8 h-8 text-stone-300" />
                </div>
                <h4 className="font-display font-bold text-stone-800 text-lg">Your cart is empty</h4>
                <p className="text-stone-400 text-sm mt-1 max-w-[250px] mx-auto">Add slices of pizzas from our menu to get began!</p>
                <button 
                  id="cart-back-to-shop"
                  onClick={onClose} 
                  className="mt-6 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl transition cursor-pointer text-sm"
                >
                  Explore Sourdough Menu
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div id={`cart-row-${item.id}`} key={item.id} className="bg-white p-4 rounded-2xl border border-stone-200/70 flex gap-4 relative group">
                    {/* Tiny representation image */}
                    <div className="w-16 h-16 rounded-xl bg-amber-50/50 shrink-0 border border-stone-100 flex items-center justify-center font-display font-extrabold text-2xl text-amber-600">
                      🍕
                    </div>

                    {/* Details Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="text-stone-900 font-bold text-sm truncate pr-4">{item.name}</h4>
                        <button 
                          id={`cart-delete-${item.id}`}
                          onClick={() => onRemoveItem(item.id)}
                          className="text-stone-300 hover:text-red-500 transition-colors p-1 cursor-pointer absolute top-3 right-3"
                          title="Delete item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Display customized values */}
                      <p className="text-xs text-stone-400 font-semibold uppercase tracking-wider mt-0.5">
                        {item.size} • {CRUST_INFO[item.crust]?.name}
                      </p>

                      {item.isCustom && (
                        <div className="text-[10px] text-stone-500 bg-stone-50 p-2 rounded-lg mt-2 border border-stone-100 space-y-0.5">
                          <p><strong>Sauce:</strong> {SAUCE_INFO[item.sauce]?.name}</p>
                          <p><strong>Cheese:</strong> {item.cheeseLevel} level</p>
                          {item.toppings.length > 0 && (
                            <p><strong>Toppings:</strong> {item.toppings.map(t => t.name).join(', ')}</p>
                          )}
                        </div>
                      )}

                      {/* Price adjustment and modifiers */}
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-semibold font-mono text-stone-800">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>

                        {/* Modifiers */}
                        <div className="flex items-center bg-stone-50 border border-stone-200 rounded-lg">
                          <button 
                            id={`cart-qty-dec-${item.id}`}
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 px-2 font-bold hover:bg-stone-200 rounded-s-lg text-stone-500 transition cursor-pointer text-xs"
                          >
                            -
                          </button>
                          <span className="px-2 font-mono text-xs font-bold text-stone-700">{item.quantity}</span>
                          <button 
                            id={`cart-qty-inc-${item.id}`}
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 px-2 font-bold hover:bg-stone-200 rounded-e-lg text-stone-500 transition cursor-pointer text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            /* Checkout validation form mode */
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <span className="text-xs bg-amber-50 text-amber-800 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                Shipping & Payments
              </span>

              {/* Patient and Name Details */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-stone-400" /> Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  placeholder="Gourmet Chef"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full p-2.5 bg-white border rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 transition-all text-sm ${
                    formErrors.customerName ? 'border-red-500 focus:ring-red-200' : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-600'
                  }`}
                />
                {formErrors.customerName && <p className="text-red-500 text-[11px] font-semibold">{formErrors.customerName}</p>}
              </div>

              {/* Delivery Address */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" /> Exact Delivery Address
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  placeholder="Apt 4B, 12 Spheroid Sourdough St, NY 10012"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={`w-full p-2.5 bg-white border rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 transition-all text-sm ${
                    formErrors.address ? 'border-red-500 focus:ring-red-200' : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-600'
                  }`}
                />
                {formErrors.address && <p className="text-red-500 text-[11px] font-semibold">{formErrors.address}</p>}
              </div>

              {/* Phone contact */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-stone-400" /> Contact Phone
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  placeholder="+1 (555) 0192-384"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full p-2.5 bg-white border rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 transition-all text-sm ${
                    formErrors.phone ? 'border-red-500 focus:ring-red-200' : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-600'
                  }`}
                />
                {formErrors.phone && <p className="text-red-500 text-[11px] font-semibold">{formErrors.phone}</p>}
              </div>

              {/* Payment Methods */}
              <div className="space-y-2 mt-4 pt-3 border-t border-stone-200">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-stone-400" /> Payment Methods
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="pay-cash-btn"
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer text-xs font-bold ${
                      paymentMethod === 'cash' 
                        ? 'border-amber-600 bg-amber-50/50 text-amber-900' 
                        : 'border-stone-200 bg-white text-stone-600'
                    }`}
                  >
                    💵 Cash on Delivery
                  </button>
                  <button
                    id="pay-card-btn"
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer text-xs font-bold ${
                      paymentMethod === 'card' 
                        ? 'border-amber-600 bg-amber-50/50 text-amber-900' 
                        : 'border-stone-200 bg-white text-stone-600'
                    }`}
                  >
                    💳 Sim Credit Card
                  </button>
                </div>
              </div>

              {/* Sim Credit Card Form Fields */}
              {paymentMethod === 'card' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="space-y-3 bg-stone-100 p-4 rounded-2xl border border-stone-200 overflow-hidden"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Card Number</label>
                    <input
                      id="card-number-input"
                      type="text"
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      maxLength={19}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                      className="w-full p-2 bg-white border border-stone-300 rounded-lg text-stone-800 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                    {formErrors.cardNumber && <p className="text-red-500 text-[10px] font-semibold">{formErrors.cardNumber}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Expiry (MM/YY)</label>
                      <input
                        id="card-expiry-input"
                        type="text"
                        placeholder="12/28"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full p-2 bg-white border border-stone-300 rounded-lg text-stone-800 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                      {formErrors.cardExpiry && <p className="text-red-500 text-[10px] font-semibold">{formErrors.cardExpiry}</p>}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">CVV Code</label>
                      <input
                        id="card-cvv-input"
                        type="password"
                        placeholder="***"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full p-2 bg-white border border-stone-300 rounded-lg text-stone-800 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                      {formErrors.cardCvv && <p className="text-red-500 text-[10px] font-semibold">{formErrors.cardCvv}</p>}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Secure badge */}
              <div className="flex items-center gap-2 text-stone-400 text-xs mt-4 justify-center bg-stone-50 p-2.5 rounded-lg border border-stone-200/55">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Simulated secure end-to-end sandbox delivery checkout.</span>
              </div>
            </form>
          )}
        </div>

        {/* Calculations / Summary Footer (Only if cart is not empty) */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-stone-200 space-y-4">
            {/* Promo code field (except in checkout screen to keep things clean) */}
            {!isCheckoutMode && (
              <div className="space-y-1.5 text-left">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-widest block">Apply Sourdough Discount Coupon</span>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-3.5 h-3.5" />
                    <input
                      id="coupon-input"
                      type="text"
                      placeholder="Try code: PIZZA20"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value); setCouponError(''); }}
                      className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-700 placeholder-stone-400 focus:outline-none focus:border-amber-500 text-xs font-semibold"
                    />
                  </div>
                  <button
                    id="apply-coupon-btn"
                    onClick={handleApplyCoupon}
                    className="bg-stone-900 hover:bg-stone-800 text-white px-3.5 rounded-xl font-semibold transition cursor-pointer text-xs"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-red-500 text-[10px] font-medium pl-1">{couponError}</p>}
              </div>
            )}

            {/* Active discount Coupon Tag */}
            {activeCoupon && (
              <div className="bg-emerald-50 text-emerald-800 p-2.5 rounded-xl border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold">Coupon {activeCoupon.code} Joined</p>
                    <p className="text-emerald-600 text-[10px]">{activeCoupon.description}</p>
                  </div>
                </div>
                <button 
                  id="remove-coupon-btn"
                  onClick={handleRemoveCoupon} 
                  className="text-stone-300 hover:text-stone-600 p-1 font-semibold text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Checkout Pricing overview */}
            <div className="space-y-1.5 text-sm pt-2">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal Items</span>
                <span className="font-mono">${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount ({activeCoupon?.discountPercent}%)</span>
                  <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-500">
                <span>Packaging & Delivery</span>
                <span className="font-mono">${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-800 font-extrabold text-lg pt-2 border-t border-stone-100">
                <span>Total Amount Due</span>
                <span className="font-mono text-amber-600">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Primary Action Button */}
            {!isCheckoutMode ? (
              <button
                id="to-checkout-btn"
                onClick={() => setIsCheckoutMode(true)}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-600/10 hover:shadow-lg cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  id="cancel-checkout-btn"
                  type="button"
                  onClick={() => setIsCheckoutMode(false)}
                  className="w-1/3 py-3.5 bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold rounded-2xl transition cursor-pointer text-sm text-center"
                >
                  Back
                </button>
                <button
                  id="submit-order-checkout-btn"
                  onClick={handleCheckoutSubmit}
                  className="w-2/3 bg-amber-600 hover:bg-amber-700 text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer text-sm"
                >
                  <span>Submit Order Now</span>
                  <Check className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
