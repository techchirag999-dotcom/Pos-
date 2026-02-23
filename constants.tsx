import { MenuItem, ItemCategory, Table, TableStatus } from './types';

export const MENU_ITEMS: MenuItem[] = [
  // --- FOOD (10 ITEMS) ---
  { id: 'f1', name: 'Tandoori Paneer Tikka', price: 450, category: ItemCategory.FOOD, isVeg: true, image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=60', description: 'Clay-oven roasted cottage cheese with spices.' },
  { id: 'f2', name: 'Butter Chicken Pot', price: 580, category: ItemCategory.FOOD, isVeg: false, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=60', description: 'Creamy chicken curry served with a touch of fenugreek.' },
  { id: 'f3', name: 'Truffle Mushroom Risotto', price: 650, category: ItemCategory.FOOD, isVeg: true, image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&q=60', description: 'Creamy Arborio rice with wild mushrooms and truffle oil.' },
  { id: 'f4', name: 'Grilled Salmon Asparagus', price: 850, category: ItemCategory.FOOD, isVeg: false, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&q=60', description: 'Atlantic salmon with lemon butter sauce.' },
  { id: 'f5', name: 'Red Cliff Special Pizza', price: 720, category: ItemCategory.FOOD, isVeg: false, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=60', description: 'Spicy pepperoni, smoked ham on sourdough base.' },
  { id: 'f6', name: 'Classic Caesar Salad', price: 380, category: ItemCategory.FOOD, isVeg: true, image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&q=60', description: 'Crisp romaine, parmesan, and garlic croutons.' },
  { id: 'f7', name: 'Lamb Seekh Kebab', price: 550, category: ItemCategory.FOOD, isVeg: false, image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=60', description: 'Minced lamb skewers with aromatic spices.' },
  { id: 'f8', name: 'Wild Mushroom Pasta', price: 480, category: ItemCategory.FOOD, isVeg: true, image: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?w=400&q=60', description: 'Penne served in creamy white wine sauce.' },
  { id: 'f9', name: 'Crispy Calamari Rings', price: 420, category: ItemCategory.FOOD, isVeg: false, image: 'https://images.unsplash.com/photo-1590593162201-f67611a18b87?w=400&q=60', description: 'Golden fried squid with garlic aioli.' },
  { id: 'f10', name: 'Dal Makhani Signature', price: 320, category: ItemCategory.FOOD, isVeg: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=60', description: '24-hour slow cooked black lentils.' },

  // --- HOOKAH (10 ITEMS) ---
  { id: 'h1', name: 'Double Apple Classic', price: 1200, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Traditional premium molasses blend.' },
  { id: 'h2', name: 'Mint Cooler', price: 1200, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Refreshing icy mint flavor.' },
  { id: 'h3', name: 'Brain Freezer Mix', price: 1400, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Ultra-chilled strong menthol blend.' },
  { id: 'h4', name: 'Watermelon Sugar', price: 1300, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Sweet summer watermelon notes.' },
  { id: 'h5', name: 'Spring Water Fusion', price: 1500, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Light floral and airy experience.' },
  { id: 'h6', name: 'Commissioner Special', price: 1800, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Our house secret recipe blend.' },
  { id: 'h7', name: 'Pan Rasna Classic', price: 1200, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Indian betel leaf spiced flavor.' },
  { id: 'h8', name: 'Gum Mastica', price: 1300, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Traditional Arabic gum base.' },
  { id: 'h9', name: 'Kiwi Strawberry', price: 1400, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Fruity mix of kiwi and berries.' },
  { id: 'h10', name: 'Blueberry Mint', price: 1400, category: ItemCategory.HOOKAH, isVeg: true, image: 'https://images.unsplash.com/photo-1541093113199-a2e9d84e903f?w=400&q=60', description: 'Sweet blueberry with a minty kick.' },

  // --- DRINKS (10 ITEMS) ---
  { id: 'd1', name: 'Old Fashioned', price: 550, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&q=60', description: 'Bourbon, bitters, and orange twist.' },
  { id: 'd2', name: 'Virgin Mojito', price: 250, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=60', description: 'Fresh mint, lime, and soda.' },
  { id: 'd3', name: 'Espresso Martini', price: 480, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1545438102-799c3991ffb2?w=400&q=60', description: 'Vodka, coffee liqueur, and espresso.' },
  { id: 'd4', name: 'Whiskey Sour', price: 520, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=400&q=60', description: 'Whiskey, lemon, and egg white.' },
  { id: 'd5', name: 'Blue Mocktail', price: 220, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=60', description: 'Blue curacao with sprite and lime.' },
  { id: 'd6', name: 'Long Island Tea', price: 650, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&q=60', description: 'Five spirits topped with cola.' },
  { id: 'd7', name: 'Classic Margarita', price: 450, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?w=400&q=60', description: 'Tequila and fresh lime juice.' },
  { id: 'd8', name: 'Piña Colada', price: 420, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1544145945-f904253d0c7b?w=400&q=60', description: 'Rum, coconut, and pineapple.' },
  { id: 'd9', name: 'Merlot Red Wine', price: 680, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=60', description: 'Premium Merlot with oaky notes.' },
  { id: 'd10', name: 'White Chardonnay', price: 680, category: ItemCategory.DRINK, isVeg: true, image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=60', description: 'Chilled crisp and fruity wine.' }
];

export const INITIAL_TABLES: Table[] = [
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `${i + 1}`,
    status: TableStatus.FREE,
    category: 'General' as const,
    currentOrderItems: []
  })),
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `B${i + 1}`,
    status: TableStatus.FREE,
    category: 'Bar' as const,
    currentOrderItems: []
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `C${i + 1}`,
    status: TableStatus.FREE,
    category: 'Cabin' as const,
    currentOrderItems: []
  }))
];

export const GST_RATE = 0.18;