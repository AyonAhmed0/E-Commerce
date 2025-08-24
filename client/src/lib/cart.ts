import { CartItem } from "@shared/schema";

const CART_KEY = "modernstore_cart";

export const getCartItems = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const saveCartItems = (items: CartItem[]): void => {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save cart items:", error);
  }
};

export const addToCart = (item: Omit<CartItem, "id">): CartItem[] => {
  const items = getCartItems();
  const existingIndex = items.findIndex(
    (cartItem) =>
      cartItem.productId === item.productId &&
      cartItem.selectedColor === item.selectedColor &&
      cartItem.selectedSize === item.selectedSize
  );

  if (existingIndex >= 0) {
    items[existingIndex].quantity += item.quantity;
  } else {
    const newItem: CartItem = {
      id: `${item.productId}_${item.selectedColor || ""}_${item.selectedSize || ""}_${Date.now()}`,
      ...item,
    };
    items.push(newItem);
  }

  saveCartItems(items);
  return items;
};

export const updateCartItemQuantity = (id: string, quantity: number): CartItem[] => {
  const items = getCartItems();
  const itemIndex = items.findIndex((item) => item.id === id);

  if (itemIndex >= 0) {
    if (quantity <= 0) {
      items.splice(itemIndex, 1);
    } else {
      items[itemIndex].quantity = Math.min(quantity, items[itemIndex].stock);
    }
  }

  saveCartItems(items);
  return items;
};

export const removeFromCart = (id: string): CartItem[] => {
  const items = getCartItems().filter((item) => item.id !== id);
  saveCartItems(items);
  return items;
};

export const clearCart = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(CART_KEY);
  }
};

export const getCartTotal = (items: CartItem[]): number => {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
};

export const getCartItemCount = (items: CartItem[]): number => {
  return items.reduce((count, item) => count + item.quantity, 0);
};
