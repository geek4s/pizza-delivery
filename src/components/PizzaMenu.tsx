import { useState, useMemo } from 'react';
import { Pizza, PizzaSize } from '../types';
import { PIZZAS } from '../data';
import { Search, Flame, Leaf, Star, ShoppingBag, ShoppingCart, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PizzaMenuProps {
  onAddToCart: (pizza: Pizza, size: PizzaSize) => void;
  onOpenCustomBuilder: (pizza?: Pizza) => void;
}

export default function PizzaMenu(props: PizzaMenuProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, PizzaSize>>({});

  const categories = [
    { id: 'all', label: '🍕 All Slices' },
    { id: 'signature', label: '⭐ Signature Slices' },
    { id: 'vegetarian', label: '🌿 Vegetarian' },
    { id: 'spicy', label: '🔥 Spicy Diablo' },
    { id: 'beverage', label: '🥤 Cold Beverages' }
  ];

  // Filter pizzas based on search term and selected category
  const filteredPizzas = useMemo(() => {
    return PIZZAS.filter(pizza => {
      const matchesSearch = pizza.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            pizza.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            pizza.ingredients.some(ing => ing.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || 
                              (selectedCategory === 'vegetarian' && pizza.isVeg) ||
                              (selectedCategory === 'spicy' && pizza.isSpicy) ||
                              pizza.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const handleSizeChange = (pizzaId: string, size: PizzaSize) => {
    setSelectedSizes(prev => ({
      ...prev,
      [pizzaId]: size
    }));
  };

  return (
    <section id="menu-section" className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Visual Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-amber-600 font-semibold text-sm uppercase tracking-widest bg-amber-50 px-3 py-1.5 rounded-full inline-block">
          Fresh From Our Stone Oven
        </span>
        <h2 className="text-3xl md:text-5xl font-display font-extrabold text-stone-900 mt-3 tracking-tight">
          Explore Our Signature Slices
        </h2>
        <p className="text-stone-600 mt-4 text-base md:text-lg">
          Crafted with 48-hour slow-fermented sourdough, fresh heirloom tomatoes, and premium local ingredients. Custom adjustments welcome!
        </p>
      </div>

      {/* Inputs, Filters & Searches */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-stone-100 mb-8">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 w-4 h-4" />
          <input
            id="menu-search-input"
            type="text"
            placeholder="Search pizza, ingredients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-sm"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none snap-x">
          {categories.map(cat => (
            <button
              id={`cat-btn-${cat.id}`}
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-medium whitespace-nowrap transition-all duration-200 snap-center cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/15 scale-102'
                  : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-100 hover:text-stone-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Menu Pizzas */}
      {filteredPizzas.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-stone-200 p-8">
          <ShoppingCart className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500 font-medium">No slices matched your search.</p>
          <button 
            id="reset-search-btn"
            onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }} 
            className="mt-3 text-sm text-amber-600 font-semibold hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredPizzas.map((pizza) => {
              const currentSize = selectedSizes[pizza.id] || 'medium';
              const displayPrice = pizza.sizePrices[currentSize];

              return (
                <motion.div
                  id={`pizza-card-${pizza.id}`}
                  key={pizza.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border border-stone-100 flex flex-col group justify-between"
                >
                  {/* Image and badges */}
                  <div className="relative aspect-4/3 bg-stone-100 overflow-hidden">
                    {/* Visual Pizza Svg fallback based on image name */}
                    <div className="absolute inset-0 flex items-center justify-center bg-radial from-amber-50 to-orange-100 group-hover:scale-105 transition-transform duration-500">
                      {/* Decorative elements representing pizza slices */}
                      <PizzaGraphic type={pizza.image} theme={pizza.category === 'vegetarian' ? 'green' : pizza.isSpicy ? 'red' : 'amber'} />
                    </div>

                    {/* Badge panel */}
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                      {pizza.isVeg && (
                        <span className="flex items-center gap-1 bg-emerald-600/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-xs">
                          <Leaf className="w-3 h-3" /> Vegetarian
                        </span>
                      )}
                      {pizza.isSpicy && (
                        <span className="flex items-center gap-1 bg-red-600/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-xs animate-pulse">
                          <Flame className="w-3 h-3 fill-white" /> Spicy Diablo
                        </span>
                      )}
                    </div>

                    {/* Ratings Badge */}
                    <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-xs text-stone-800 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>{pizza.ratings}</span>
                      <span className="text-stone-400 font-normal">({pizza.reviewsCount})</span>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-display font-bold text-stone-900 group-hover:text-amber-600 transition-colors">
                        {pizza.name}
                      </h3>
                      <p className="text-stone-500 text-xs md:text-sm mt-2 line-clamp-3 leading-relaxed">
                        {pizza.description}
                      </p>

                      {/* Ingredients list */}
                      <div className="flex flex-wrap gap-1 mt-4">
                        {pizza.ingredients.slice(0, 4).map((ing, i) => (
                          <span key={i} className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md font-medium">
                            {ing}
                          </span>
                        ))}
                        {pizza.ingredients.length > 4 && (
                          <span className="text-[10px] text-amber-600 font-semibold px-1.5 py-0.5 uppercase tracking-wider">
                            +{pizza.ingredients.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-5 border-t border-stone-100">
                      {/* Size prices options */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs text-stone-400 font-semibold uppercase tracking-wider">Select Size</span>
                        <div className="flex bg-stone-50 p-1 rounded-lg border border-stone-100">
                          {['small', 'medium', 'large'].map((sz) => (
                            <button
                              id={`size-opt-${pizza.id}-${sz}`}
                              key={sz}
                              type="button"
                              onClick={() => handleSizeChange(pizza.id, sz as PizzaSize)}
                              className={`px-3 py-1 text-xs font-semibold rounded-md uppercase transition-all cursor-pointer ${
                                currentSize === sz
                                  ? 'bg-stone-800 text-white shadow-xs'
                                  : 'text-stone-500 hover:text-stone-900'
                              }`}
                            >
                              {sz[0]}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Pricing and Actions */}
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs text-stone-400 block font-medium leading-none mb-0.5">Price</span>
                          <span className="text-2xl font-display font-extrabold text-stone-900">
                            ${displayPrice.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          {/* Custom customize button (except beverages) */}
                          {pizza.category !== 'beverage' && (
                            <button
                              id={`custom-pizza-btn-${pizza.id}`}
                              onClick={() => props.onOpenCustomBuilder(pizza)}
                              title="Customize ingredients & crust"
                              className="bg-amber-50 hover:bg-amber-100 text-amber-700 p-3 rounded-2xl transition-all border border-amber-100 hover:border-amber-200 cursor-pointer text-xs font-semibold flex items-center gap-1.5"
                            >
                              <Sparkles className="w-4 h-4" />
                              <span className="hidden xl:inline">Customize</span>
                            </button>
                          )}
                          
                          <button
                            id={`add-to-cart-btn-${pizza.id}`}
                            onClick={() => props.onAddToCart(pizza, currentSize)}
                            className="bg-amber-600 hover:bg-amber-700 text-white p-3 px-4 rounded-2xl font-semibold flex items-center gap-2 transition-all shadow-md shadow-amber-600/10 hover:shadow-amber-600/20 hover:scale-[1.02] active:scale-98 cursor-pointer text-sm"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}

// Inline SVGs for beautiful graphical represent of custom pizzas
function PizzaGraphic({ type, theme }: { type: string, theme: string }) {
  const isDrink = type.startsWith('drink_');

  if (isDrink) {
    return (
      <svg viewBox="0 0 100 100" className="w-32 h-32 drop-shadow-md">
        {/* Glass outline */}
        <path d="M 35,25 L 40,80 A 5,5 0 0 0 50,85 A 5,5 0 0 0 60,80 L 65,25 Z" fill="rgba(255, 255, 255, 0.4)" stroke="#78716c" strokeWidth="2.5" />
        {/* Liquid level */}
        <path d="M 37.5,45 L 40,80 A 5,5 0 0 0 50,83 A 5,5 0 0 0 60,80 L 62.5,45 Z" fill={theme === 'green' ? '#10b981' : theme === 'red' ? '#ec4899' : '#f59e0b'} opacity="0.8" />
        {/* Ice cubes */}
        <rect x="42" y="50" width="8" height="8" rx="1" fill="#fff" opacity="0.6" transform="rotate(15, 46, 54)" />
        <rect x="48" y="65" width="9" height="9" rx="1" fill="#fff" opacity="0.6" transform="rotate(-10, 52.5, 69.5)" />
        {/* Lemon slice or berry on the rim */}
        {type === 'drink_lemon' ? (
          <circle cx="35" cy="25" r="8" fill="#facc15" stroke="#eab308" strokeWidth="1.5" />
        ) : (
          <circle cx="35" cy="25" r="6" fill="#be123c" />
        )}
        {/* Straw */}
        <line x1="48" y1="15" x2="42" y2="60" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Draw a delicious pizza graphics
  return (
    <svg viewBox="0 0 120 120" className="w-40 h-40 drop-shadow-xl animate-fade-in group-hover:rotate-12 transition-transform duration-700">
      <defs>
        <radialGradient id="cheeseGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="75%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
        <radialGradient id="crustGrad" cx="50%" cy="50%" r="50%">
          <stop offset="85%" stopColor="#f5f5f4" />
          <stop offset="92%" stopColor="#d6d3d1" />
          <stop offset="95%" stopColor="#a8a29e" />
          <stop offset="100%" stopColor="#78716c" />
        </radialGradient>
      </defs>

      {/* Dough / Outer Crust Ring */}
      <circle cx="60" cy="60" r="54" fill="#e7e5e4" stroke="#a16207" strokeWidth="6" />
      <circle cx="60" cy="60" r="49" fill="#dc2626" /> {/* Tomato base */}
      <circle cx="60" cy="60" r="45" fill="url(#cheeseGrad)" /> {/* Cheese layer */}

      {/* Specialty Toppings Graphics */}
      {type === 'pepperoni' && (
        <>
          <circle cx="40" cy="40" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="80" cy="45" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="60" cy="80" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="55" cy="45" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="70" cy="70" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="45" cy="68" r="5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
          {/* jalapeños */}
          <circle cx="35" cy="53" r="4" fill="#15803d" stroke="#166534" strokeWidth="1" />
          <circle cx="72" cy="35" r="4" fill="#15803d" stroke="#166534" strokeWidth="1" />
          <circle cx="83" cy="65" r="4" fill="#15803d" stroke="#166534" strokeWidth="1" />
        </>
      )}

      {type === 'margherita' && (
        <>
          {/* basil leaves (green blobs) */}
          <path d="M42,35 C42,28 35,32 38,38 C41,40 45,38 42,35 Z" fill="#22c55e" />
          <path d="M80,75 C80,68 73,72 76,78 C79,80 83,78 80,75 Z" fill="#22c55e" />
          <path d="M78,38 C75,32 68,36 71,42 C74,45 80,42 78,38 Z" fill="#22c55e" />
          <path d="M38,70 C35,64 28,68 31,74 C34,77 40,74 38,70 Z" fill="#22c55e" />
          {/* white buffalo cheese blobs */}
          <circle cx="52" cy="58" r="7" fill="#fff" opacity="0.9" />
          <circle cx="70" cy="52" r="6" fill="#fff" opacity="0.9" />
          <circle cx="45" cy="45" r="5" fill="#fff" opacity="0.9" />
          <circle cx="68" cy="68" r="8" fill="#fff" opacity="0.9" />
        </>
      )}

      {type === 'mushroom' && (
        <>
          {/* Mushrooms */}
          <path d="M40,40 Q40,35 45,35 Q50,35 50,40 Z M45,40 L45,45" stroke="#71717a" strokeWidth="2.5" fill="#e4e4e7" strokeLinecap="round" />
          <path d="M75,45 Q75,40 80,40 Q85,40 85,45 Z M80,45 L80,50" stroke="#71717a" strokeWidth="2.5" fill="#e4e4e7" strokeLinecap="round" />
          <path d="M55,75 Q55,70 60,70 Q65,70 65,75 Z M60,75 L60,80" stroke="#71717a" strokeWidth="2.5" fill="#e4e4e7" strokeLinecap="round" />
          <path d="M35,65 Q35,60 40,60 Q45,60 45,65 Z M40,65 L40,70" stroke="#71717a" strokeWidth="2.5" fill="#e4e4e7" strokeLinecap="round" />
          {/* spinach streaks */}
          <path d="M60,35 Q65,40 70,35" stroke="#166534" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M72,62 Q75,68 81,65" stroke="#166534" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M42,52 Q40,58 45,55" stroke="#166534" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}

      {type === 'bbq_chicken' && (
        <>
          {/* bbq stripes */}
          <path d="M22,50 Q60,30 98,50" stroke="#451a03" strokeWidth="3" fill="none" opacity="0.7" />
          <path d="M25,65 Q60,45 95,65" stroke="#451a03" strokeWidth="3" fill="none" opacity="0.7" />
          <path d="M30,35 Q60,15 90,35" stroke="#451a03" strokeWidth="3" fill="none" opacity="0.7" />
          {/* onion slices (magenta circles) */}
          <path d="M40,30 A10,10 0 0 1 50,40" stroke="#d946ef" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M80,60 A10,10 0 0 1 90,70" stroke="#d946ef" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M35,75 A10,10 0 0 1 45,85" stroke="#d946ef" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* chicken chunks (brown squares) */}
          <rect x="52" y="42" width="6" height="6" rx="1.5" fill="#d97706" />
          <rect x="70" y="32" width="5" height="5" rx="1.5" fill="#d97706" />
          <rect x="38" y="55" width="6" height="6" rx="1.5" fill="#d97706" />
          <rect x="68" y="72" width="7" height="6" rx="1.5" fill="#d97706" />
        </>
      )}

      {type === 'veggie' && (
        <>
          {/* colorful bell peppers */}
          <rect x="42" y="38" width="6" height="2" fill="#22c55e" transform="rotate(45, 42, 38)" />
          <rect x="75" y="42" width="6" height="2" fill="#eab308" transform="rotate(-25, 75, 42)" />
          <rect x="58" y="73" width="6" height="2" fill="#ef4444" transform="rotate(65, 58, 73)" />
          {/* olives */}
          <circle cx="34" cy="52" r="2.5" fill="#18181b" />
          <circle cx="84" cy="58" r="2.5" fill="#18181b" />
          <circle cx="62" cy="32" r="2.5" fill="#18181b" />
          <circle cx="48" cy="62" r="2.5" fill="#18181b" />
          {/* tomatoes */}
          <circle cx="50" cy="48" r="3.5" fill="#ef4444" />
          <circle cx="70" cy="60" r="3.5" fill="#ef4444" />
          {/* corn */}
          <circle cx="38" cy="42" r="1.5" fill="#fbbf24" />
          <circle cx="82" cy="48" r="1.5" fill="#fbbf24" />
          <circle cx="52" cy="78" r="1.5" fill="#fbbf24" />
          <circle cx="64" cy="68" r="1.5" fill="#fbbf24" />
        </>
      )}

      {type === 'meat_lovers' && (
        <>
          {/* pepperoni */}
          <circle cx="38" cy="38" r="5.5" fill="#991b1b" />
          <circle cx="82" cy="45" r="5.5" fill="#991b1b" />
          <circle cx="62" cy="78" r="5.5" fill="#991b1b" />
          {/* ham squares */}
          <rect x="48" y="52" width="7" height="7" rx="1" fill="#fda4af" />
          <rect x="68" y="35" width="6" height="6" rx="1" fill="#fda4af" />
          {/* sausage crumbles */}
          <circle cx="53" cy="32" r="2.5" fill="#78350f" />
          <circle cx="74" cy="62" r="2.5" fill="#78350f" />
          <circle cx="35" cy="65" r="2.5" fill="#78350f" />
          {/* bacon curls */}
          <path d="M42,70 Q46,72 50,70" stroke="#b91c1c" strokeWidth="2.5" fill="none" />
          <path d="M72,50 Q76,52 80,50" stroke="#b91c1c" strokeWidth="2.5" fill="none" />
        </>
      )}
    </svg>
  );
}
