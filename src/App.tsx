import { useState, useEffect } from 'react';
import { Pizza, CartItem, PizzaSize, Order } from './types';
import { PIZZAS } from './data';
import PizzaMenu from './components/PizzaMenu';
import PizzaBuilder from './components/PizzaBuilder';
import CartDrawer from './components/CartDrawer';
import OrderTracker from './components/OrderTracker';
import { 
  ShoppingBag, 
  Sparkles, 
  Flame, 
  MapPin, 
  Timer, 
  Check, 
  Coins, 
  Heart,
  ChevronDown,
  ExternalLink,
  MessageSquareQuote,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [customizingPizza, setCustomizingPizza] = useState<Pizza | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);

  // Local storage cache simulation
  useEffect(() => {
    const savedCart = localStorage.getItem('pizza_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart');
      }
    }
  }, []);

  const saveCartToStorage = (newCart: CartItem[]) => {
    localStorage.setItem('pizza_cart', JSON.stringify(newCart));
  };

  // Toast notifications manager
  const addToast = (message: string) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Add standard signature pizza directly
  const handleAddToCart = (pizza: Pizza, size: PizzaSize) => {
    const cartItem: CartItem = {
      id: `std-${Date.now()}-${Math.random().toString(36).substr(2, 3)}`,
      pizzaId: pizza.id,
      name: pizza.name,
      size,
      crust: 'classic',
      sauce: 'tomato',
      cheeseLevel: 'normal',
      toppings: [],
      price: pizza.sizePrices[size],
      quantity: 1,
      isCustom: pizza.category !== 'beverage', // can be further customized
      image: pizza.image
    };

    setCart(prev => {
      const existing = prev.find(item => item.pizzaId === pizza.id && item.size === size && !item.toppings.length && item.crust === 'classic');
      let updated;
      if (existing) {
        updated = prev.map(item => item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item);
      } else {
        updated = [...prev, cartItem];
      }
      saveCartToStorage(updated);
      return updated;
    });

    addToast(`Added ${pizza.name} (${size}) to sourdough basket!`);
  };

  // Add custom constructed pizza
  const handleAddCustomToCart = (customItem: CartItem) => {
    setCart(prev => {
      const updated = [...prev, customItem];
      saveCartToStorage(updated);
      return updated;
    });
    addToast(`Customized "${customItem.name}" placed in sourdough basket!`);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart(prev => {
      const updated = prev.map(item => {
        if (item.id === id) {
          return { ...item, quantity: Math.max(1, item.quantity + delta) };
        }
        return item;
      });
      saveCartToStorage(updated);
      return updated;
    });
  };

  const handleRemoveItem = (id: string) => {
    setCart(prev => {
      const item = prev.find(i => i.id === id);
      const updated = prev.filter(i => i.id !== id);
      if (item) {
        addToast(`Removed ${item.name} from basket.`);
      }
      saveCartToStorage(updated);
      return updated;
    });
  };

  const handlePlaceOrder = (order: Order) => {
    // Clear cart and store active order tracking stats
    setCart([]);
    saveCartToStorage([]);
    setIsCartOpen(false);
    setActiveOrder(order);
    addToast('Order received successfully! Redirecting you to live tracker...');
    
    // Smooth scroll up to tracker
    setTimeout(() => {
      const el = document.getElementById('tracker-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleOpenCustomBuilder = (pizza?: Pizza) => {
    if (pizza) {
      setCustomizingPizza(pizza);
    } else {
      setCustomizingPizza(null);
    }
    setIsBuilderOpen(true);
  };

  const totalCartQty = cart.reduce((tot, item) => tot + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#faf9f5] selection:bg-amber-600/20 selection:text-amber-900">
      
      {/* Toast Overlay Container */}
      <div className="fixed top-5 left-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.9 }}
              className="bg-stone-900 text-white p-3 px-4 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs md:text-sm border border-stone-850 pointer-events-auto"
            >
              <div className="flex items-center gap-2">
                <span className="text-amber-500 font-bold shrink-0">🍕</span>
                <span className="font-semibold">{t.message}</span>
              </div>
              <button 
                onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
                className="text-stone-400 hover:text-white shrink-0 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Styled Top-Header */}
      <header className="sticky top-0 bg-[#faf9f5]/90 backdrop-blur-md border-b border-stone-200/50 z-30 transition-shadow">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center shadow-lg shadow-amber-600/20 relative group overflow-hidden">
              <span className="text-xl font-bold animate-bounce mt-1">🍕</span>
              <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-display font-black text-stone-900 tracking-tight leading-none">
                Slice & Sourdough
              </h1>
              <span className="text-[10px] text-amber-700 font-bold tracking-widest uppercase block mt-0.5 leading-none">Artisanal Woodfired</span>
            </div>
          </div>

          {/* Quick Nav Guides (In-Page scrolling links or features) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-stone-600">
            <a href="#menu-section" className="hover:text-amber-700 transition">Our Menu</a>
            <a href="#custom-section" className="hover:text-amber-700 transition flex items-center gap-1">Custom Lab <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">DIY</span></a>
            <a href="#features-section" className="hover:text-amber-700 transition">Our Values</a>
            <a href="#reviews-section" className="hover:text-amber-700 transition">Testimonials</a>
          </nav>

          {/* Cart Trigger Badge */}
          <button
            id="header-cart-trigger"
            onClick={() => setIsCartOpen(true)}
            className="relative bg-stone-900 hover:bg-stone-800 text-stone-100 p-2.5 px-4 rounded-xl flex items-center gap-2 transition duration-200 shadow-md shadow-stone-900/10 hover:scale-[1.02] cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-amber-500" />
            <span className="text-xs md:text-sm font-bold">Your Basket</span>
            <AnimatePresence mode="popLayout">
              {totalCartQty > 0 && (
                <motion.span
                  key={totalCartQty}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-600 text-white font-mono text-[10px] font-bold rounded-full flex items-center justify-center border border-white"
                >
                  {totalCartQty}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* Hero Showcase Section */}
      <section className="relative py-16 md:py-24 px-4 overflow-hidden">
        {/* Subtle decorative background glow circles */}
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-red-500/5 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero text (7 columns) */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
              <Flame className="w-4 h-4 text-amber-600 fill-amber-500 animate-pulse" /> 
              <span>Vesta Woodfired Stone Ovens</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-black text-stone-900 tracking-tight leading-[1.05]">
              Real Woodfired <br />
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Sourdough Pizza
              </span> <br />
              Delivered Fresh.
            </h1>

            <p className="text-stone-600 text-base md:text-xl max-w-xl leading-relaxed">
              We slow-ferment our signature sourdough for 48 hours for ultimate airy texture. Flash-fired at 900°F inside our central limestone brick chambers. Crisped leopard spots, gooey local cheeses.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <a
                id="hero-explore-menu-btn"
                href="#menu-section"
                className="px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white text-base font-bold rounded-2xl transition shadow-lg shadow-amber-600/15 text-center cursor-pointer"
              >
                🍕 Explore Slices Menu
              </a>
              <button
                id="hero-open-builder-btn"
                onClick={() => handleOpenCustomBuilder()}
                className="px-8 py-4 bg-white hover:bg-stone-50 text-stone-850 text-base font-bold rounded-2xl transition border border-stone-200 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Custom Sourdough Lab</span>
              </button>
            </div>

            {/* In-Line highlights counters */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-200/60 max-w-md">
              <div>
                <span className="text-2xl md:text-3xl font-display font-black text-stone-900 block font-mono">48h</span>
                <span className="text-xs text-stone-500 font-medium">Sourdough Rise</span>
              </div>
              <div>
                <span className="text-2xl md:text-3xl font-display font-black text-stone-900 block font-mono">900°F</span>
                <span className="text-xs text-stone-500 font-medium">Stone Brick Heat</span>
              </div>
              <div>
                <span className="text-2xl md:text-3xl font-display font-black text-stone-900 block font-mono">25m</span>
                <span className="text-xs text-stone-500 font-medium">Simulated Arrival</span>
              </div>
            </div>
          </div>

          {/* Hero graphic illustrations panel (5 columns) */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-72 h-72 sm:w-96 sm:h-96">
              {/* Spinning wooden table plate background visual */}
              <div className="absolute inset-0 bg-stone-200 rounded-full border-4 border-amber-900/10 overflow-hidden animate-spin-slow">
                <div className="absolute inset-4 border border-stone-300 border-dashed rounded-full" />
                <div className="absolute inset-24 border border-stone-300 border-dashed rounded-full" />
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-stone-300/50" />
              </div>

              {/* Glowing graphical Pizza image */}
              <div className="absolute inset-6 flex items-center justify-center scale-95 hover:scale-102 transition duration-500">
                <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-2xl">
                  {/* Outer crust */}
                  <circle cx="60" cy="60" r="54" fill="#ca8a04" stroke="#a16207" strokeWidth="4" />
                  <circle cx="60" cy="60" r="48" fill="#eab308" />
                  <circle cx="60" cy="60" r="44" fill="#dc2626" /> {/* Tomato Sauce */}
                  {/* Melted Cheese blobs */}
                  <circle cx="52" cy="48" r="38" fill="#fef08a" opacity="0.9" />
                  {/* scattered pepperonis */}
                  <circle cx="45" cy="45" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.5" />
                  <circle cx="80" cy="50" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.5" />
                  <circle cx="55" cy="80" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.5" />
                  <circle cx="60" cy="52" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.5" />
                  <circle cx="40" cy="72" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.5" />
                  {/* fresh basil leaves */}
                  <path d="M48,32 C48,27 42,29 44,34 Z" fill="#22c55e" />
                  <path d="M74,68 C74,63 68,65 70,70 Z" fill="#22c55e" />
                  <path d="M72,36 C72,31 66,33 68,38 Z" fill="#22c55e" />
                  <path d="M30,60 C30,55 24,57 26,62 Z" fill="#22c55e" />
                </svg>
              </div>

              {/* Pop-up badges */}
              <div className="absolute -top-2 -left-2 bg-white p-3 rounded-2xl shadow-lg border border-stone-100 flex items-center gap-2 animate-bounce">
                <span className="text-xl">👩‍🍳</span>
                <div className="text-left">
                  <span className="text-[10px] uppercase font-extrabold text-stone-400 block leading-tight">Secret recipe</span>
                  <span className="text-xs font-bold text-stone-900 leading-tight">Chef's Masterpiece</span>
                </div>
              </div>

              <div className="absolute -bottom-2 right-4 bg-stone-900 text-white p-3 rounded-2xl shadow-lg flex items-center gap-2">
                <span className="text-lg">⭐</span>
                <div className="text-left">
                  <span className="text-[10px] uppercase font-extrabold text-amber-500 block leading-tight">Satisfied diners</span>
                  <span className="text-xs font-bold text-stone-100 leading-tight">4.9 Average rating</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Conditionally Render Active Order Tracker Section */}
      <AnimatePresence>
        {activeOrder && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="border-b border-stone-200 bg-amber-50/20 py-8"
          >
            <OrderTracker 
              order={activeOrder} 
              onClose={() => setActiveOrder(null)} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Core signature Menu & Search Area */}
      <PizzaMenu 
        onAddToCart={handleAddToCart}
        onOpenCustomBuilder={handleOpenCustomBuilder}
      />

      {/* Pizza Builder Dynamic Trigger Segment */}
      <section id="custom-section" className="bg-[#f2f0ea] py-16 px-4 md:px-8 border-y border-stone-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative">
            <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-widest mb-1.5">Interactive design laboratory</span>
              <h3 className="text-2xl md:text-3xl font-display font-black text-stone-900 mb-3">
                Build From Sourdough Baseline
              </h3>
              <p className="text-xs md:text-sm text-stone-500 mb-6 leading-relaxed">
                Rather than choosing standard pre-build slices, our sourdough laboratory lets you design formulas dynamically. Modify dough diameters, pick Roman Ultra-Thin crust, select San Marzano tomato or barbecue swirls, block out cheeses, and choose from 20+ fresh local toppings.
              </p>

              {/* Fast visual topping checklist simulator */}
              <div className="flex flex-wrap gap-2">
                {['Premium Pepperoni', 'Italian Sausage', 'Cremini Mushrooms', 'Black Kalamata Olives', 'Basil Pesto Swirl', 'Fire Jalapeños'].map((top, i) => (
                  <span key={i} className="text-xs font-semibold bg-stone-55 text-stone-600 px-3 py-1 rounded-full border border-stone-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> {top}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 text-left space-y-5">
            <span className="text-amber-700 font-bold text-xs uppercase tracking-widest bg-amber-50 px-2.5 py-1 rounded-full inline-block">
              For Picky Eaters
            </span>
            <h3 className="text-2xl md:text-4xl font-display font-black text-stone-900 leading-tight">
              Create Your Masterpiece Formular
            </h3>
            <p className="text-stone-600 text-sm md:text-base leading-relaxed">
              Every customized master formula will appear on our live interactive virtual stove preview, calculated instantly. Surcharges are calculated automatically base by size. Feel free to name your special creation!
            </p>
            <button
              id="start-custom-lab-btn"
              onClick={() => handleOpenCustomBuilder()}
              className="mt-2 px-6 py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-2xl transition shadow-md flex items-center gap-2 cursor-pointer text-sm"
            >
              <span>Launch Sourdough Lab</span>
              <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Sourdough Values / Features section */}
      <section id="features-section" className="py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-amber-600 font-semibold text-[10px] uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full inline-block">
            Our Quality Commitments
          </span>
          <h3 className="text-2xl md:text-4xl font-display font-extrabold text-stone-900 tracking-tight mt-2 pb-1.5 border-b border-amber-65/30 max-w-xs mx-auto">
            Why Slice Sourdough?
          </h3>
          <p className="text-xs md:text-sm text-stone-500 mt-2">
            Because baking pizza is an ancient craft, we refuse to compromise on basic methodologies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/60 shadow-xs hover:border-stone-300 transition duration-300">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-xl mb-4">
              🧪
            </div>
            <h4 className="text-lg font-display font-bold text-stone-900 mb-2">48-Hr Slow Sourdough</h4>
            <p className="text-stone-500 text-xs md:text-sm leading-relaxed">
              Our master bakers cultivate pre-fermented wild yeast starters, allowing natural enzymes to pre-digest starches for high digestion values, fluffy structures, and rich complexity.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/60 shadow-xs hover:border-stone-300 transition duration-300">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-xl mb-4">
              🍅
            </div>
            <h4 className="text-lg font-display font-bold text-stone-900 mb-2">San Marzano D.O.P.</h4>
            <p className="text-stone-500 text-xs md:text-sm leading-relaxed">
              We exclusively import certified canned whole Roma tomatoes from the volcanic plains below Mount Vesuvius, hand-crushed with fresh sea salts and sweet sweet Genovese basil.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/60 shadow-xs hover:border-stone-300 transition duration-300">
            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-xl mb-4">
              🔥
            </div>
            <h4 className="text-lg font-display font-bold text-stone-900 mb-2">900°F Volcanic Fire</h4>
            <p className="text-stone-500 text-xs md:text-sm leading-relaxed">
              Baking standard pizza takes 10+ minutes. Slices on our limestone woodfired brick chambers blister inside 90 seconds, sealing moisture inside the cheese while leaving a perfect rim.
            </p>
          </div>
        </div>
      </section>

      {/* Customer Reviews/Testimonial segment */}
      <section id="reviews-section" className="bg-[#fbf9f4] py-16 px-4 md:px-8 border-t border-stone-200/60">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex justify-center mb-3">
            <MessageSquareQuote className="w-8 h-8 text-amber-600/60" />
          </div>
          <h3 className="text-2xl md:text-4xl font-display font-black text-stone-900 tracking-tight">
            Loved By Local Pizza Critics
          </h3>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="bg-white p-6 rounded-2xl border border-stone-200/60 relative">
              <span className="text-xs text-amber-600 font-bold block mb-1">★★★★★ Excellent Crust</span>
              <p className="text-stone-600 text-xs md:text-sm italic">
                "The leopard spots on the crust can only be produced by raw, authentic high-temperature stone wood ovens. Highly recommend customizing your base with White Truffle Oil drizzle!"
              </p>
              <div className="mt-4 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-stone-200 font-bold font-display text-xs flex items-center justify-center">
                  M
                </div>
                <div>
                  <span className="text-xs font-bold block text-stone-800">Marcus Vance</span>
                  <span className="text-[10px] text-stone-400">NY Pizza Critic Enthusiast</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200/60 relative">
              <span className="text-xs text-amber-600 font-bold block mb-1">★★★★★ Sourdough Masterpiece</span>
              <p className="text-stone-600 text-xs md:text-sm italic">
                "As someone who struggles with standard cheap doughs, their 48-hour fermentation is an absolute game-changer. The interactive builder is so fun to plan out cheese stuffed crusts."
              </p>
              <div className="mt-4 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-stone-200 font-bold font-display text-xs flex items-center justify-center">
                  H
                </div>
                <div>
                  <span className="text-xs font-bold block text-stone-800">Helena Rostova</span>
                  <span className="text-[10px] text-stone-400">Gastronomy Blogger</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Styled Footer */}
      <footer className="bg-stone-900 text-stone-300 py-16 px-4 md:px-8 border-t border-stone-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🍕</span>
              <span className="text-lg font-display font-extrabold text-white tracking-tight">Slice & Sourdough</span>
            </div>
            <p className="text-stone-400 text-xs leading-relaxed">
              Honest gourmet Italian pizza crafting. Hand-tossed sourdough rise, baked using actual high-temp oak fire inside standard stone ovens.
            </p>
            <span className="text-[10px] bg-stone-800 text-stone-400 px-2 py-1 rounded-sm border border-stone-700 font-mono inline-block">
              EST. 2026 • NEW YORK CITY
            </span>
          </div>

          {/* Col 2 Hours */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-widest border-b border-stone-800 pb-2">Brick Chambers Working Hours</h4>
            <ul className="text-xs font-mono text-stone-400 space-y-1.5">
              <li>Mon - Thu: 11:30 AM - 10:00 PM</li>
              <li className="text-amber-500">Fri - Sat: 11:00 AM - 11:30 PM</li>
              <li>Sunday: 12:00 PM - 9:30 PM</li>
            </ul>
          </div>

          {/* Col 3 Quick Locations link mock */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-widest border-b border-stone-800 pb-2">Simulated Ovens Near You</h4>
            <ul className="text-xs text-stone-400 space-y-1.5 flex flex-col">
              <li>📍 Chelsea Pizza Lab Sourdough Chambers</li>
              <li>📍 Williamsburg Sourdough Brick Oven</li>
              <li>📍 East Village Stone Fire Chambers</li>
              <li className="text-amber-500 font-semibold cursor-pointer hover:underline mt-1">📍 View 12 locations nationwide</li>
            </ul>
          </div>

          {/* Col 4 Newsletter / Customer sandbox help */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-widest border-b border-stone-800 pb-2">Sandbox Platform Notes</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              This is a fully local client-side interactive pizza ordering simulation. No real credit cards or currency charges will apply.
            </p>
            <div className="flex items-center gap-1 bg-stone-800 p-2 rounded-lg border border-stone-700/60 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
              <span className="text-[10px] font-mono text-stone-400">SYS STATUS: GREEN ACTIVE</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-stone-805 text-center text-stone-500 text-xs flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Slice & Sourdough LLC. Crafted in high-integrity React sandboxes.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-stone-300 transition">Terms of Crust</a>
            <a href="#" className="hover:text-stone-300 transition">Sourdough Privacy Policy</a>
          </div>
        </div>
      </footer>

      {/* Core Modals & Drawers */}
      <AnimatePresence>
        {isBuilderOpen && (
          <PizzaBuilder
            customizingPizza={customizingPizza}
            onClose={() => { setIsBuilderOpen(false); setCustomizingPizza(null); }}
            onAddCustomToCart={handleAddCustomToCart}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCartOpen && (
          <CartDrawer
            cart={cart}
            onClose={() => setIsCartOpen(false)}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onPlaceOrder={handlePlaceOrder}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
