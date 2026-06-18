import { useState, useEffect } from 'react';
import { Pizza, ToppingItem, PizzaSize, PizzaCrust, PizzaSauce, CheeseLevel, CartItem } from '../types';
import { TOPPINGS, CRUST_INFO, SAUCE_INFO } from '../data';
import { Layers, Plus, Minus, Check, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TOPPING_COORDINATES: Record<string, {x: number, y: number}[]> = {
  pepperoni: [
    {x: 42, y: 34}, {x: 76, y: 37}, {x: 58, y: 58}, {x: 34, y: 52},
    {x: 82, y: 62}, {x: 54, y: 80}, {x: 38, y: 74}, {x: 76, y: 78}, {x: 64, y: 44}
  ],
  sausage: [
    {x: 48, y: 26}, {x: 80, y: 52}, {x: 30, y: 43}, {x: 66, y: 73},
    {x: 40, y: 80}, {x: 56, y: 36}, {x: 70, y: 28}, {x: 46, y: 66}
  ],
  bacon: [
    {x: 36, y: 30}, {x: 76, y: 33}, {x: 50, y: 50}, {x: 63, y: 66},
    {x: 33, y: 66}, {x: 80, y: 70}, {x: 56, y: 83}, {x: 43, y: 48}
  ],
  chicken: [
    {x: 40, y: 40}, {x: 70, y: 46}, {x: 58, y: 30}, {x: 46, y: 76},
    {x: 74, y: 76}, {x: 33, y: 58}, {x: 60, y: 56}, {x: 83, y: 58}
  ],
  ham: [
    {x: 42, y: 46}, {x: 74, y: 40}, {x: 56, y: 63}, {x: 36, y: 76},
    {x: 80, y: 48}, {x: 46, y: 30}, {x: 66, y: 80}, {x: 50, y: 86}
  ],
  mushrooms: [
    {x: 46, y: 46}, {x: 66, y: 53}, {x: 56, y: 76}, {x: 36, y: 36},
    {x: 76, y: 36}, {x: 72, y: 72}, {x: 32, y: 70}, {x: 53, y: 30}
  ],
  olives: [
    {x: 50, y: 33}, {x: 66, y: 30}, {x: 30, y: 50}, {x: 86, y: 46},
    {x: 40, y: 60}, {x: 76, y: 60}, {x: 56, y: 70}, {x: 46, y: 80}
  ],
  peppers: [
    {x: 36, y: 46}, {x: 70, y: 33}, {x: 60, y: 80}, {x: 48, y: 53},
    {x: 80, y: 56}, {x: 40, y: 70}, {x: 76, y: 76}, {x: 56, y: 26}
  ],
  jalapenos: [
    {x: 43, y: 53}, {x: 73, y: 43}, {x: 58, y: 68}, {x: 36, y: 36},
    {x: 80, y: 66}, {x: 50, y: 78}, {x: 38, y: 63}, {x: 66, y: 30}
  ],
  onions: [
    {x: 48, y: 40}, {x: 72, y: 70}, {x: 30, y: 60}, {x: 60, y: 30},
    {x: 83, y: 33}, {x: 42, y: 80}, {x: 76, y: 50}, {x: 50, y: 60}
  ],
  tomatoes: [
    {x: 38, y: 56}, {x: 78, y: 50}, {x: 56, y: 46}, {x: 60, y: 86},
    {x: 33, y: 40}, {x: 70, y: 76}, {x: 46, y: 70}, {x: 72, y: 26}
  ],
  basil: [
    {x: 46, y: 58}, {x: 70, y: 56}, {x: 50, y: 36}, {x: 62, y: 78},
    {x: 36, y: 80}, {x: 78, y: 70}
  ],
  corn: [
    {x: 43, y: 43}, {x: 73, y: 48}, {x: 53, y: 63}, {x: 33, y: 68},
    {x: 83, y: 40}, {x: 56, y: 33}, {x: 66, y: 73}, {x: 46, y: 83}
  ]
};

interface PizzaBuilderProps {
  customizingPizza: Pizza | null; // NULL means building custom sourdough from scratch
  onClose: () => void;
  onAddCustomToCart: (customItem: CartItem) => void;
}

export default function PizzaBuilder({ customizingPizza, onClose, onAddCustomToCart }: PizzaBuilderProps) {
  // Config state
  const [size, setSize] = useState<PizzaSize>('medium');
  const [crust, setCrust] = useState<PizzaCrust>('classic');
  const [sauce, setSauce] = useState<PizzaSauce>('tomato');
  const [cheeseLevel, setCheeseLevel] = useState<CheeseLevel>('normal');
  const [selectedToppings, setSelectedToppings] = useState<ToppingItem[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [customName, setCustomName] = useState('');

  // Suffix customized status
  useEffect(() => {
    if (customizingPizza) {
      setSize('medium');
      setCrust('classic');
      setCustomName(`Custom ${customizingPizza.name}`);
      
      // Auto pre-populate core toppings matching signature pizza if possible
      const matchedTopps: ToppingItem[] = [];
      const lowerIngs = customizingPizza.ingredients.map(i => i.toLowerCase());
      
      TOPPINGS.forEach(topp => {
        const matchesName = lowerIngs.some(i => i.includes(topp.id) || i.includes(topp.name.toLowerCase().split(' ')[1] || ''));
        if (matchesName) {
          matchedTopps.push(topp);
        }
      });
      setSelectedToppings(matchedTopps);
    } else {
      setSize('medium');
      setCrust('classic');
      setSauce('tomato');
      setCheeseLevel('normal');
      setSelectedToppings([]);
      setCustomName('My Custom Sourdough Masterpiece');
    }
  }, [customizingPizza]);

  // Compute total Price
  const totalPrice = (() => {
    // 1. Base cost from size
    let base = 13.99;
    if (customizingPizza) {
      base = customizingPizza.sizePrices[size];
    } else {
      if (size === 'small') base = 11.99;
      if (size === 'medium') base = 13.99;
      if (size === 'large') base = 16.99;
    }

    // 2. Crust surcharge
    const crustSurcharge = CRUST_INFO[crust]?.surcharge || 0;

    // 3. Cheese surcharge
    let cheeseCost = 0;
    if (cheeseLevel === 'extra') cheeseCost = 1.50;
    if (cheeseLevel === 'double') cheeseCost = 3.00;

    // 4. Toppings cost
    const toppingsCost = selectedToppings.reduce((total, top) => total + top.price, 0);

    return (base + crustSurcharge + cheeseCost + toppingsCost);
  })();

  const toggleTopping = (topping: ToppingItem) => {
    setSelectedToppings(prev => {
      const exists = prev.find(t => t.id === topping.id);
      if (exists) {
        return prev.filter(t => t.id !== topping.id);
      } else {
        return [...prev, topping];
      }
    });
  };

  const handleResetToppings = () => {
    setSelectedToppings([]);
  };

  const handleAddAndClose = () => {
    const finalName = customName.trim() || (customizingPizza ? `Customized ${customizingPizza.name}` : "My Custom Sourdough");
    
    const customItem: CartItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      pizzaId: customizingPizza?.id || 'custom-sourdough',
      name: finalName,
      size,
      crust,
      sauce,
      cheeseLevel,
      toppings: selectedToppings,
      price: totalPrice,
      quantity,
      isCustom: true,
      image: customizingPizza?.image || 'custom_custom'
    };

    onAddCustomToCart(customItem);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-stone-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="bg-[#fcfbf7] rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden border border-stone-200 grid grid-cols-1 lg:grid-cols-12 max-h-[92vh] lg:max-h-[85vh]"
      >
        {/* Left Side: Live Pizza Preview Visualizer (5 cols) */}
        <div className="lg:col-span-5 bg-stone-100 p-6 lg:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3" /> Live Sourdough Lab
              </span>
              <button 
                id="reset-canvas-btn"
                onClick={handleResetToppings} 
                className="text-xs text-stone-500 hover:text-stone-800 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Clear Base
              </button>
            </div>

            <input
              id="pizza-name-input"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Name your recipe..."
              className="bg-transparent text-xl font-display font-extrabold text-stone-900 border-b border-dashed border-stone-300 focus:border-amber-500 focus:outline-none w-full pb-1 mb-2 hover:border-stone-400 transition-colors"
            />
            <p className="text-xs text-stone-500">
              {customizingPizza ? `Refining our ${customizingPizza.name} baseline recipe.` : "Forming your pizza brick by brick."}
            </p>
          </div>

          {/* Interactive SVG Render Canvas */}
          <div className="my-8 flex items-center justify-center relative">
            <svg 
              viewBox="0 0 100 100" 
              className={`w-56 h-56 md:w-72 md:h-72 drop-shadow-2xl transition-all duration-300 ${
                size === 'small' ? 'scale-85' : size === 'medium' ? 'scale-95' : 'scale-105'
              }`}
            >
              {/* Wooden Board Background */}
              <circle cx="50" cy="50" r="49" fill="#e7e5e4" stroke="#d6d3d1" strokeWidth="1" />
              <path d="M 12 50 L 88 50" stroke="#d6d3d1" strokeWidth="0.5" />
              <path d="M 50 12 L 50 88" stroke="#d6d3d1" strokeWidth="0.5" />

              {/* Pizza Crust Dough shadow */}
              <circle cx="50" cy="50" r="44" fill="#a8a29e" opacity="0.1" />

              {/* Crust rendering depending on selected type */}
              <circle 
                cx="50" 
                cy="50" 
                r="43" 
                fill="#eab308" 
                stroke={crust === 'stuffed-crust' ? '#854d0e' : '#a16207'} 
                strokeWidth={crust === 'stuffed-crust' ? '4.5' : crust === 'thin' ? '2.2' : '3.5'} 
              />

              {/* Sauce Base style selection */}
              <circle 
                cx="50" 
                cy="50" 
                r={crust === 'stuffed-crust' ? '39' : crust === 'thin' ? '41.2' : '40'} 
                fill={
                  sauce === 'tomato' ? '#dc2626' : 
                  sauce === 'bbq' ? '#451a03' : 
                  sauce === 'white-garlic' ? '#f5f5f4' : '#16a34a'
                } 
              />

              {/* Cheese level rendering opacity */}
              {cheeseLevel !== 'none' && (
                <circle 
                  cx="50" 
                  cy="50" 
                  r={crust === 'stuffed-crust' ? '37' : crust === 'thin' ? '39' : '38'} 
                  fill="#fef08a" 
                  opacity={
                    cheeseLevel === 'normal' ? '0.75' : 
                    cheeseLevel === 'extra' ? '0.90' : '0.96'
                  } 
                />
              )}

              {/* Topping dots layering */}
              {selectedToppings.map((tp) => {
                const coordinates = TOPPING_COORDINATES[tp.id] || [{x: 50, y: 50}];
                return coordinates.map((coord, idx) => {
                  return (
                    <g key={`${tp.id}-${idx}`}>
                      {/* Render custom micro illustration geometries based on topping ID */}
                      {tp.id === 'pepperoni' && (
                        <circle cx={coord.x} cy={coord.y} r="3" fill={tp.color} stroke="#7f1d1d" strokeWidth="0.5" />
                      )}
                      {tp.id === 'mushrooms' && (
                        <path d={`M ${coord.x - 2} ${coord.y} Q ${coord.x} ${coord.y - 3} ${coord.x + 2} ${coord.y} Z`} fill={tp.color} />
                      )}
                      {tp.id === 'olives' && (
                        <circle cx={coord.x} cy={coord.y} r="1.5" fill={tp.color} stroke="#fef08a" strokeWidth="0.2" />
                      )}
                      {tp.id === 'peppers' && (
                        <rect x={coord.x - 1.5} y={coord.y - 0.7} width="3" height="1.5" rx="0.3" fill={tp.color} transform={`rotate(${idx * 40}, ${coord.x}, ${coord.y})`} />
                      )}
                      {tp.id === 'basil' && (
                        <path d={`M ${coord.x} ${coord.y} C ${coord.x} ${coord.y - 2.5} ${coord.x - 2.5} ${coord.y} ${coord.x} ${coord.y} Z`} fill={tp.color} />
                      )}
                      {/* Spring Generic dot if not custom geometry */}
                      {['pepperoni', 'mushrooms', 'olives', 'peppers', 'basil'].indexOf(tp.id) === -1 && (
                        <circle cx={coord.x} cy={coord.y} r="2" fill={tp.color} />
                      )}
                    </g>
                  );
                });
              })}
            </svg>

            {/* Custom Crust Stamp Indicator */}
            <div className="absolute bottom-1 bg-white/90 backdrop-blur-xs text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-stone-200">
              {CRUST_INFO[crust]?.name}
            </div>
          </div>

          {/* Pricing Info bar */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 flex items-center justify-between">
            <div>
              <span className="text-xs text-stone-400 font-medium">Single Price</span>
              <span className="text-xl font-display font-black text-stone-900 block">${totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-400 font-medium mr-1">Qty</span>
              <div className="flex items-center bg-stone-50 border border-stone-200 rounded-lg">
                <button 
                  id="qty-dec-btn"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))} 
                  className="p-1 px-2.5 font-bold hover:bg-stone-100 rounded-s-lg text-stone-600 transition cursor-pointer"
                >
                  -
                </button>
                <span className="px-2 font-display font-semibold text-sm text-stone-800">{quantity}</span>
                <button 
                  id="qty-inc-btn"
                  onClick={() => setQuantity(q => q + 1)} 
                  className="p-1 px-2.5 font-bold hover:bg-stone-100 rounded-e-lg text-stone-600 transition cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Options and Configurations Selection Tab (7 cols) */}
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between overflow-y-auto max-h-[50vh] lg:max-h-full">
          <div>
            {/* Steps & Option Titles */}
            <h3 className="text-lg font-display font-bold text-stone-900 mb-5 flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-600" /> Choose Crust, Base & Toppings
            </h3>

            {/* Options grid */}
            <div className="space-y-6">
              {/* Option 1: Pizza Size */}
              <div>
                <span className="text-xs font-bold text-stone-400 uppercase tracking-widest block mb-2">1. Diameter Selection</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['small', 'medium', 'large'] as PizzaSize[]).map((sz) => {
                    const priceOffset = customizingPizza 
                      ? customizingPizza.sizePrices[sz] 
                      : (sz === 'small' ? 11.99 : sz === 'medium' ? 13.99 : 16.99);

                    return (
                      <button
                        id={`builder-size-${sz}`}
                        key={sz}
                        onClick={() => setSize(sz)}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          size === sz 
                            ? 'border-amber-600 bg-amber-50/50 text-amber-900 font-bold' 
                            : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <span className="block text-xs uppercase font-semibold leading-none mb-1">{sz}</span>
                        <span className="text-xs text-stone-500 font-mono">${priceOffset.toFixed(2)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option 2: Pizza Crust */}
              <div>
                <span className="text-xs font-bold text-stone-400 uppercase tracking-widest block mb-2">2. Sourdough Crust Type</span>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(CRUST_INFO) as PizzaCrust[]).map((cr) => {
                    const info = CRUST_INFO[cr];
                    return (
                      <button
                        id={`builder-crust-${cr}`}
                        key={cr}
                        onClick={() => setCrust(cr)}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          crust === cr 
                            ? 'border-amber-600 bg-amber-50/50' 
                            : 'border-stone-200 bg-white hover:bg-stone-50'
                        }`}
                      >
                        <div>
                          <span className={`text-xs font-bold block ${crust === cr ? 'text-amber-900' : 'text-stone-800'}`}>{info.name}</span>
                          <span className="text-[10px] text-stone-400 mt-1 line-clamp-1 leading-tight">{info.desc}</span>
                        </div>
                        {info.surcharge > 0 && (
                          <span className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded-sm font-semibold inline-block mt-2">
                            +${info.surcharge.toFixed(2)} Surcharge
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option 3: Sauces */}
              <div>
                <span className="text-xs font-bold text-stone-400 uppercase tracking-widest block mb-2">3. Sourdough Base Sauce</span>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(SAUCE_INFO) as PizzaSauce[]).map((sc) => {
                    const info = SAUCE_INFO[sc];
                    return (
                      <button
                        id={`builder-sauce-${sc}`}
                        key={sc}
                        onClick={() => setSauce(sc)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          sauce === sc 
                            ? 'border-amber-600 bg-amber-50/50 text-amber-900 font-bold' 
                            : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-xs font-bold block">{info.name}</span>
                        <span className="text-[10px] text-stone-400 mt-1 line-clamp-1 font-normal leading-tight">{info.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option 4: Cheese Levels */}
              <div>
                <span className="text-xs font-bold text-stone-400 uppercase tracking-widest block mb-2">4. Cheese Levels</span>
                <div className="grid grid-cols-4 gap-2">
                  {(['none', 'normal', 'extra', 'double'] as CheeseLevel[]).map((ch) => {
                    let costMsg = 'Free';
                    if (ch === 'extra') costMsg = '+$1.50';
                    if (ch === 'double') costMsg = '+$3.00';

                    return (
                      <button
                        id={`builder-cheese-${ch}`}
                        key={ch}
                        onClick={() => setCheeseLevel(ch)}
                        className={`p-2 py-3 rounded-xl border text-center transition-all cursor-pointer ${
                          cheeseLevel === ch 
                            ? 'border-amber-600 bg-amber-50/50 text-amber-900 font-bold' 
                            : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <span className="block text-xs uppercase font-semibold leading-tight">{ch}</span>
                        <span className="text-[10px] text-stone-400 font-medium block mt-1">{costMsg}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option 5: Premium Toppings Marketplace */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">5. Premium Pizza Toppings</span>
                  <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-md">
                    {selectedToppings.length} selected
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Category grids */}
                  {['meat', 'veg', 'cheese', 'sauce'].map((cat) => {
                    const toppsInCat = TOPPINGS.filter(t => t.category === cat);
                    return (
                      <div key={cat}>
                        <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block mb-1.5 border-b border-stone-100 pb-0.5">
                          {cat === 'meat' ? '🥩 Artisanal Meats' : cat === 'veg' ? '🌿 Organic Vegetables' : cat === 'cheese' ? '🧀 Gourmet Cheeses' : '✨ Sauces, Glazes & Oils'}
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {toppsInCat.map((tp) => {
                            const isSelected = selectedToppings.some(t => t.id === tp.id);
                            return (
                              <button
                                id={`builder-topping-${tp.id}`}
                                key={tp.id}
                                onClick={() => toggleTopping(tp)}
                                className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                                  isSelected 
                                    ? 'border-amber-600 bg-amber-50/30 font-semibold' 
                                    : 'border-stone-100 bg-stone-50/50 hover:bg-stone-100/50'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span 
                                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-stone-200" 
                                    style={{ backgroundColor: tp.color }}
                                  />
                                  <span className="text-xs text-stone-800 truncate max-w-[85px] sm:max-w-[100px]">{tp.name}</span>
                                </div>
                                <span className={`text-[10px] font-mono shrink-0 ml-1 font-semibold ${isSelected ? 'text-amber-700' : 'text-stone-400'}`}>
                                  ${tp.price.toFixed(2)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer Buttons */}
          <div className="mt-8 pt-5 border-t border-stone-200 flex flex-col sm:flex-row gap-3 justify-end items-center">
            {/* Display total price details */}
            <div className="w-full sm:w-auto text-center sm:text-right mb-3 sm:mb-0">
              <span className="text-xs text-stone-400 block font-medium">Subtotal Order Price</span>
              <span className="text-3xl font-display font-extrabold text-stone-900 block leading-none">
                ${(totalPrice * quantity).toFixed(2)}
              </span>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                id="close-builder-btn"
                type="button"
                onClick={onClose}
                className="w-1/2 sm:w-auto px-5 py-3 rounded-2xl bg-stone-100 text-stone-600 hover:bg-stone-200 font-semibold transition cursor-pointer text-sm"
              >
                Cancel
              </button>
              <button
                id="add-builder-to-cart-btn"
                type="button"
                onClick={handleAddAndClose}
                className="w-1/2 sm:w-auto px-6 py-3 rounded-2xl bg-amber-600 text-white hover:bg-amber-700 font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-amber-600/15 cursor-pointer text-sm"
              >
                <span>Add Custom Slice</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
