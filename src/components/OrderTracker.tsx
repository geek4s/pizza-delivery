import { useState, useEffect } from 'react';
import { Order, OrderStage } from '../types';
import { Check, ClipboardList, Flame, Truck, FlameKindling, Store, MapPin, Bike, Volume2, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface OrderTrackerProps {
  order: Order;
  onClose: () => void;
}

const STAGES: { stage: OrderStage; label: string; desc: string; icon: any }[] = [
  { 
    stage: 'received', 
    label: 'Order Approved', 
    desc: 'Our central sourdough bakery validated your formula.', 
    icon: ClipboardList 
  },
  { 
    stage: 'preparing', 
    label: 'Crafting Pizza', 
    desc: 'Bakers are stretching slow-fermented dough and layering mozzarella cheeses.', 
    icon: FlameKindling 
  },
  { 
    stage: 'baking', 
    label: 'Brick-Oven Roasted', 
    desc: 'Blistered inside our 900°F artisanal stone pizza oven.', 
    icon: Flame 
  },
  { 
    stage: 'delivering', 
    label: 'En Route', 
    desc: 'Out for lightning delivery with our insulated thermal pouch courier.', 
    icon: Truck 
  },
  { 
    stage: 'arrived', 
    label: 'Steaming Arrived!', 
    desc: 'Knocking at your door. Please enjoy immediately!', 
    icon: Store 
  }
];

export default function OrderTracker({ order, onClose }: OrderTrackerProps) {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [remainingMinutes, setRemainingMinutes] = useState(order.estimatedMinutes);

  // Auto progression of simulated delivery
  useEffect(() => {
    // Progress stages every 8 seconds for sandbox demo purposes
    const stageTimer = setInterval(() => {
      setCurrentStageIndex((prev) => {
        if (prev < STAGES.length - 1) {
          // Adjust remaining delivery minutes as we progress
          setRemainingMinutes(m => Math.max(0, m - Math.floor(m / (STAGES.length - prev))));
          return prev + 1;
        }
        clearInterval(stageTimer);
        return prev;
      });
    }, 8000);

    return () => clearInterval(stageTimer);
  }, []);

  // Set manual bypass override to let reviewers easily check advanced delivery statuses
  const forceSetStage = (index: number) => {
    setCurrentStageIndex(index);
    if (index === STAGES.length - 1) {
      setRemainingMinutes(0);
    } else {
      setRemainingMinutes(Math.max(5, Math.floor(order.estimatedMinutes * (1 - index / STAGES.length))));
    }
  };

  const currentStage = STAGES[currentStageIndex];

  return (
    <div id="tracker-section" className="py-12 px-4 md:px-8 max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-stone-200/80 relative overflow-hidden">
        
        {/* Confetti Accent Decoration */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />

        {/* Top Header Grid */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3" /> Live Sourdough Satellite Dispatch
              </span>
              <span className="text-xs text-stone-400 font-mono">Invoice ID: {order.id}</span>
            </div>
            <h2 className="text-2xl font-display font-black text-stone-900 mt-2">
              Live Cooking Tracker
            </h2>
            <p className="text-xs text-stone-500">
              Placed at {order.timestamp} • Pay via <span className="font-semibold text-amber-700">{order.paymentMethod}</span>
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200/80 p-4 rounded-2xl text-center md:text-right shrink-0 w-full md:w-auto">
            <span className="text-xs text-stone-500 block uppercase font-bold tracking-wider mb-0.5">Estimated In</span>
            <span className="text-3xl font-display font-black text-amber-700 font-mono">
              {remainingMinutes > 0 ? `${remainingMinutes} Mins` : `Arrived! 🍕`}
            </span>
          </div>
        </div>

        {/* Dynamic Scooter Rider Dotted Path */}
        <div className="my-10 px-2 md:px-8 relative">
          <div className="relative h-2.5 bg-stone-100 rounded-full border border-stone-200/50">
            {/* Filled Progress Bar */}
            <motion.div 
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${(currentStageIndex / (STAGES.length - 1)) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
            />

            {/* Scooter marker riding on the progress line */}
            <motion.div 
              className="absolute -top-4 -translate-x-1/2 bg-amber-600 text-white p-1.5 rounded-full shadow-lg border-2 border-white z-10"
              animate={{ left: `${(currentStageIndex / (STAGES.length - 1)) * 100}%` }}
              transition={{ type: 'spring', stiffness: 70, damping: 15 }}
            >
              <Bike className="w-4 h-4" />
            </motion.div>
          </div>

          {/* Core step nodes */}
          <div className="grid grid-cols-5 mt-6 text-center">
            {STAGES.map((stg, idx) => {
              const StageIcon = stg.icon;
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;

              return (
                <div key={stg.stage} className="flex flex-col items-center group relative cursor-pointer" onClick={() => forceSetStage(idx)}>
                  <div 
                    className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isPast 
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                        : isCurrent 
                          ? 'bg-amber-600 border-amber-600 text-white shadow-lg shadow-amber-600/20 scale-110' 
                          : 'bg-white border-stone-200 text-stone-400 group-hover:border-stone-400'
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4 md:w-5 md:h-5 stroke-[2.5]" /> : <StageIcon className="w-4 h-4 md:w-5 md:h-5" />}
                  </div>
                  <span className={`text-[10px] md:text-xs font-bold mt-2 truncate max-w-full ${isCurrent ? 'text-stone-900 font-extrabold' : 'text-stone-400'}`}>
                    {stg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Active Status Highlights */}
        <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200/60 flex gap-4 items-start">
          <div className="bg-amber-100 text-amber-800 p-2.5 rounded-xl font-bold shrink-0 mt-0.5">
            🛎️
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-stone-900">Current Phase: {currentStage.label}</h4>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">{currentStage.desc}</p>
          </div>
        </div>

        {/* Delivery Destination Address Specs */}
        <div className="mt-8 pt-6 border-t border-stone-100 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Courier Destination</span>
            <div className="flex gap-2.5 mt-2.5">
              <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-stone-800 leading-none">{order.customerName}</p>
                <p className="text-xs text-stone-500 mt-1 lines-clamp-2">{order.address}</p>
                <p className="text-xs text-stone-400 mt-1 font-mono">{order.phone}</p>
              </div>
            </div>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Formula Order Checklist</span>
            <div className="mt-2 text-xs text-stone-600 space-y-1 bg-stone-50/70 p-3 rounded-xl border border-stone-100 max-h-[100px] overflow-y-auto">
              {order.items.map((it, i) => (
                <div key={i} className="flex justify-between font-medium">
                  <span className="truncate max-w-[200px]">{it.quantity}x {it.name} ({it.size})</span>
                  <span className="font-mono text-stone-500">${(it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold border-t border-stone-200/60 pt-1.5 mt-1.5 text-stone-800">
                <span>Total Amount paid</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Baker's Interactive Bypass Panel helper alert */}
        <div className="mt-8 pt-5 border-t border-stone-100 text-center flex flex-col sm:flex-row items-center justify-between gap-3 text-stone-400 text-xs">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Sandbox Mode: Click any stage above to fast-forward simulated timelines.</span>
          </div>

          <button
            id="finish-order-tracker-btn"
            onClick={onClose}
            className="px-4 py-2 bg-stone-900 text-white font-semibold rounded-lg hover:bg-stone-800 transition cursor-pointer text-xs"
          >
            Create New Oven Order
          </button>
        </div>
      </div>
    </div>
  );
}
