export type PizzaCategory = 'signature' | 'classic' | 'vegetarian' | 'spicy' | 'beverage';

export interface Pizza {
  id: string;
  name: string;
  description: string;
  category: PizzaCategory;
  basePrice: number; // default price (medium)
  image: string;     // URL or keyword
  ratings: number;
  reviewsCount: number;
  isSpicy: boolean;
  isVeg: boolean;
  sizePrices: {
    small: number;
    medium: number;
    large: number;
  };
  ingredients: string[];
}

export type ToppingCategory = 'veg' | 'meat' | 'cheese' | 'sauce';

export interface ToppingItem {
  id: string;
  name: string;
  price: number;
  category: ToppingCategory;
  color: string; // for rendering a visual indicator
}

export type PizzaSize = 'small' | 'medium' | 'large';
export type PizzaCrust = 'classic' | 'thin' | 'stuffed-crust' | 'gluten-free';
export type PizzaSauce = 'tomato' | 'bbq' | 'white-garlic' | 'pesto';
export type CheeseLevel = 'none' | 'normal' | 'extra' | 'double';

export interface CartItem {
  id: string; // unique cart item id (different from pizza.id if customized)
  pizzaId: string;
  name: string;
  size: PizzaSize;
  crust: PizzaCrust;
  sauce: PizzaSauce;
  cheeseLevel: CheeseLevel;
  toppings: ToppingItem[];
  price: number; // price per item
  quantity: number;
  isCustom: boolean;
  image: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
}

export type OrderStage = 'received' | 'preparing' | 'baking' | 'delivering' | 'arrived';

export interface Order {
  id: string;
  customerName: string;
  address: string;
  phone: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStage;
  timestamp: string;
  paymentMethod: string;
  estimatedMinutes: number;
}
