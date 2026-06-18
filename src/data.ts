import { Pizza, ToppingItem, Coupon } from './types';

export const PIZZAS: Pizza[] = [
  {
    id: 'margherita',
    name: 'Margherita Supreme',
    description: 'The standard Italian classic: loaded with organic San Marzano tomato sauce, fresh buffalo mozzarella, aromatic fresh sweet basil leaves, and a drizzle of premium extra virgin olive oil.',
    category: 'vegetarian',
    basePrice: 13.99,
    image: 'margherita',
    ratings: 4.8,
    reviewsCount: 142,
    isSpicy: false,
    isVeg: true,
    sizePrices: {
      small: 11.99,
      medium: 13.99,
      large: 16.99,
    },
    ingredients: ['San Marzano Tomato Sauce', 'Buffalo Mozzarella', 'Fresh Basil Leaves', 'Extra Virgin Olive Oil']
  },
  {
    id: 'pepperoni-diablo',
    name: 'Spicy Pepperoni Diablo',
    description: 'For spice lovers. Layered with zesty signature marinara, premium double dry-cured pepperoni slices, fresh jalapeños, red chili flakes, and hot honey honey-drizzled to perfection.',
    category: 'spicy',
    basePrice: 15.99,
    image: 'pepperoni',
    ratings: 4.9,
    reviewsCount: 218,
    isSpicy: true,
    isVeg: false,
    sizePrices: {
      small: 13.99,
      medium: 15.99,
      large: 18.99,
    },
    ingredients: ['Zesty Marinara', 'Double Dry-Cured Pepperoni', 'Fresh Jalapeños', 'Chili Flakes', 'Hot Honey Drizzle']
  },
  {
    id: 'bbq-feast',
    name: 'Smoked BBQ Chicken Feast',
    description: 'A savory blend of hickory-smoked BBQ sauce, tender slow-cooked pulled chicken breast, sliced red onions, fresh cilantro, and a blend of smoked provolone and mozzarella cheeses.',
    category: 'classic',
    basePrice: 16.49,
    image: 'bbq_chicken',
    ratings: 4.7,
    reviewsCount: 96,
    isSpicy: false,
    isVeg: false,
    sizePrices: {
      small: 14.49,
      medium: 16.49,
      large: 19.49,
    },
    ingredients: ['Hickory BBQ Sauce', 'Smoked Chicken Breast', 'Red Onion Slices', 'Fresh Cilantro', 'Provolone Blend']
  },
  {
    id: 'truffle-mushroom',
    name: 'Roasted Truffle Mushroom',
    description: 'A decadent gourmet masterpiece. Features a white garlic cream sauce base, wild roasted cremini & shiitake mushrooms, baby spinach, caramelized yellow onions, and finish-drizzled with black truffle oil.',
    category: 'vegetarian',
    basePrice: 17.99,
    image: 'mushroom',
    ratings: 4.9,
    reviewsCount: 184,
    isSpicy: false,
    isVeg: true,
    sizePrices: {
      small: 15.99,
      medium: 17.99,
      large: 21.99,
    },
    ingredients: ['Garlic Cream Sauce', 'Cremini Mushrooms', 'Shiitake Mushrooms', 'Baby Spinach', 'Caramelized Onions', 'Black Truffle Oil']
  },
  {
    id: 'garden-harvest',
    name: 'Vibrant Garden Harvest',
    description: 'Supercharged with colorful seasonal vegetables. Red and yellow bell peppers, sweet sweetcorn, cherry tomatoes, sliced red onions, black kalamata olives, and baby spinach, over a savory tomato base.',
    category: 'vegetarian',
    basePrice: 14.99,
    image: 'veggie',
    ratings: 4.6,
    reviewsCount: 88,
    isSpicy: false,
    isVeg: true,
    sizePrices: {
      small: 12.99,
      medium: 14.99,
      large: 17.99,
    },
    ingredients: ['Tomato Sauce', 'Bell Peppers Blend', 'Sweetcorn', 'Cherry Tomatoes', 'Red Onions', 'Kalamata Olives', 'Baby Spinach']
  },
  {
    id: 'meat-lovers',
    name: 'Meat Lover’s Colossal',
    description: 'Ultimate protein pack. Overflowing with premium dry-cured pepperoni, crumbly gourmet Italian fennel sausage, hickory-smoked bacon strips, and honey-roasted ham on a double cheese baseline.',
    category: 'signature',
    basePrice: 18.99,
    image: 'meat_lovers',
    ratings: 4.9,
    reviewsCount: 310,
    isSpicy: false,
    isVeg: false,
    sizePrices: {
      small: 16.99,
      medium: 18.99,
      large: 22.99,
    },
    ingredients: ['Marinara', 'Mozzarella Duo', 'Pepperoni', 'Italian Fennel Sausage', 'Smoked Bacon', 'Honey Roasted Ham']
  },
  {
    id: 'limonata',
    name: 'Sparkling Limonata',
    description: 'A refreshing fizzy drink crafted from real organic Sicilian lemons, natural cane sugar, and mineral-rich sparkling water.',
    category: 'beverage',
    basePrice: 3.49,
    image: 'drink_lemon',
    ratings: 4.7,
    reviewsCount: 52,
    isSpicy: false,
    isVeg: true,
    sizePrices: {
      small: 2.49,
      medium: 3.49,
      large: 4.49,
    },
    ingredients: ['Sicilian Lemons', 'Organic Cane Sugar', 'Sparkling Water', 'Ice']
  },
  {
    id: 'berry-fuse',
    name: 'Wild Berry Iced Brew',
    description: 'Chilled signature black tea cold-infused with sweet wild raspberries, farm blackberries, fresh mint leaves, and a dash of lime.',
    category: 'beverage',
    basePrice: 3.99,
    image: 'drink_berries',
    ratings: 4.8,
    reviewsCount: 61,
    isSpicy: false,
    isVeg: true,
    sizePrices: {
      small: 2.99,
      medium: 3.99,
      large: 4.99,
    },
    ingredients: ['Cold-Brewed Black Tea', 'Wild Raspberries', 'Wild Blackberries', 'Fresh Mint', 'Lime Juice']
  }
];

export const TOPPINGS: ToppingItem[] = [
  // Meat categories
  { id: 'pepperoni', name: 'Premium Pepperoni', price: 1.75, category: 'meat', color: '#dc2626' },
  { id: 'sausage', name: 'Italian Fennel Sausage', price: 1.75, category: 'meat', color: '#9a3412' },
  { id: 'bacon', name: 'Smoked Bacon Strips', price: 1.99, category: 'meat', color: '#b91c1c' },
  { id: 'chicken', name: 'Smoked Pulled Chicken', price: 1.75, category: 'meat', color: '#d97706' },
  { id: 'ham', name: 'Honey-Roasted Ham', price: 1.50, category: 'meat', color: '#fda4af' },

  // Veg categories
  { id: 'mushrooms', name: 'Gourmet Cremini', price: 1.25, category: 'veg', color: '#a1a1aa' },
  { id: 'olives', name: 'Black Kalamata Olives', price: 1.00, category: 'veg', color: '#27272a' },
  { id: 'peppers', name: 'Sweet Bell Peppers', price: 1.25, category: 'veg', color: '#22c55e' },
  { id: 'jalapenos', name: 'Spicy Fire Jalapeños', price: 1.00, category: 'veg', color: '#15803d' },
  { id: 'onions', name: 'Sweet Red Onions', price: 1.00, category: 'veg', color: '#a21caf' },
  { id: 'tomatoes', name: 'Sun-Ripened Tomatoes', price: 1.25, category: 'veg', color: '#ef4444' },
  { id: 'basil', name: 'Fresh Arom Basil', price: 0.75, category: 'veg', color: '#4ade80' },
  { id: 'corn', name: 'Sweet Golden Corn', price: 1.00, category: 'veg', color: '#eab308' },

  // Cheese categories
  { id: 'extra-mozzarella', name: 'Extra Mozzarella', price: 1.50, category: 'cheese', color: '#fef08a' },
  { id: 'gorgonzola', name: 'Aged Gorgonzola Blue', price: 1.99, category: 'cheese', color: '#cbd5e1' },
  { id: 'parmesan', name: 'Shaved Parmigiano Reggiano', price: 1.50, category: 'cheese', color: '#fef08a' },
  { id: 'vegan-cheese', name: 'Premium Plant-Based Cheese', price: 2.25, category: 'cheese', color: '#fef9c3' },

  // Sauce upgrades
  { id: 'truffle-oil', name: 'White Truffle Oil Drizzle', price: 2.50, category: 'sauce', color: '#eab308' },
  { id: 'hot-honey', name: 'Fiery Hot Honey Drizzle', price: 1.50, category: 'sauce', color: '#ea580c' },
  { id: 'pesto-swirl', name: 'Traditional Pesto Swirl', price: 1.50, category: 'sauce', color: '#16a34a' }
];

export const COUPONS: Coupon[] = [
  { code: 'PIZZA20', discountPercent: 20, description: 'Get 20% off your entire order (No minimum spend)' },
  { code: 'CHEEZY30', discountPercent: 30, description: '30% off orders when ordering a custom pizza' },
  { code: 'FREESHIP', discountPercent: 10, description: 'Save 10% as a complimentary delivery coupon' }
];

export const CRUST_INFO = {
  classic: { name: 'Hand-Tossed Classic', desc: 'Deliciously airy on the inside, crisped gold on the outside.', surcharge: 0 },
  thin: { name: 'Roman Ultra-Thin Crispy', desc: 'Light, cracker-style crunch, highlighting fresh toppings.', surcharge: 0 },
  'stuffed-crust': { name: 'Decadent Cheese Stuffed', desc: 'Crust filled with gooey mozzarella & light garlic herb.', surcharge: 2.99 },
  'gluten-free': { name: 'Premium Gluten-Free', desc: 'Crispy ancient-grain dough made without gluten.', surcharge: 3.50 }
};

export const SAUCE_INFO = {
  tomato: { name: 'San Marzano Marinara', desc: 'Classic cooked vine-ripened tomatoes, garlic, oregano.' },
  bbq: { name: 'Smoky Sweet Hickory BBQ', desc: 'Rich, caramelized, sweet BBQ sauce with hickory wood notes.' },
  'white-garlic': { name: 'Creamy White Garlic & Herb', desc: 'Rich cream sauce base infused with roasted garlic.' },
  pesto: { name: 'Sweet Basil Pesto Genovese', desc: 'Aromatic basil, pine nuts, parmigiano, and cold-pressed olive oil.' }
};
