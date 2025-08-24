import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect, createContext } from "react";
import { CartItem } from "@shared/schema";
import { getCartItems } from "@/lib/cart";
import Home from "@/pages/home";
import Admin from "@/pages/admin";
import Checkout from "@/pages/checkout";
import NotFound from "@/pages/not-found";

export type CartContextType = {
  items: CartItem[];
  setItems: (items: CartItem[]) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
};

export const CartContext = createContext<CartContextType>({
  items: [],
  setItems: () => {},
  isCartOpen: false,
  setIsCartOpen: () => {},
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={Admin} />
      <Route path="/checkout" component={Checkout} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    setCartItems(getCartItems());
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartContext.Provider
          value={{
            items: cartItems,
            setItems: setCartItems,
            isCartOpen,
            setIsCartOpen,
          }}
        >
          <Toaster />
          <Router />
        </CartContext.Provider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
