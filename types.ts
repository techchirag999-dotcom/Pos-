export enum UserRole {
  WAITER = 'Waiter',
  BARTENDER = 'Bartender',
  BILLING = 'Billing Executive',
  ADMIN = 'Admin'
}

export enum TableStatus {
  FREE = 'Free',
  OCCUPIED = 'Occupied',
  BILL_REQUESTED = 'Bill Requested',
  RESERVED = 'Reserved'
}

export enum ItemCategory {
  FOOD = 'Food',
  DRINK = 'Drink',
  HOOKAH = 'Hookah'
}

export type TableCategory = 'General' | 'Bar' | 'Cabin';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: ItemCategory;
  isVeg: boolean;
  isAlcoholic?: boolean;
  image: string;
  description: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  status: 'Pending' | 'Ready' | 'Served' | 'Voided';
  category: ItemCategory;
  isVeg?: boolean;
  isAlcoholic?: boolean;
  notes?: string; 
  voidReason?: string;
}

export interface EditLog {
  id: string;
  tableId: string;
  itemId: string;
  menuItemId: string;
  itemName: string;
  oldQuantity: number;
  newQuantity: number;
  timestamp: number;
  staffName: string;
  role: UserRole;
  action: 'Add' | 'Update' | 'Remove' | 'Void' | 'Transfer';
}

export interface KOT {
  id: string;
  tableId: string;
  items: OrderItem[];
  timestamp: number;
  type: 'Kitchen' | 'Bar';
  staffName: string;
  completed: boolean;
  isReprint?: boolean;
}

export interface Table {
  id: string;
  status: TableStatus;
  category: TableCategory;
  currentOrderItems: OrderItem[];
  occupiedSince?: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface Bill {
  id: string;
  tableId: string;
  items: OrderItem[];
  subtotal: number;
  gst: number;
  serviceCharge: number;
  discount: number;
  tip: number;
  total: number;
  paymentMode: string; // "Cash", "Card", "UPI", "Split"
  timestamp: number;
  staffName: string;
  customerName: string;
  customerPhone: string;
  isSplit?: boolean;
}