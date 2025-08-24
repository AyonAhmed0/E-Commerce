import { useContext } from "react";
import { useLocation } from "wouter";
import { CartContext } from "@/App";
import { updateCartItemQuantity, removeFromCart, getCartTotal } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Minus, Plus, Trash2, X } from "lucide-react";

export default function CartSidebar() {
  const { items, setItems, isCartOpen, setIsCartOpen } = useContext(CartContext);
  const [, setLocation] = useLocation();

  const handleQuantityChange = (id: string, delta: number) => {
    const item = items.find(item => item.id === id);
    if (!item) return;
    
    const newQuantity = item.quantity + delta;
    const updatedItems = updateCartItemQuantity(id, newQuantity);
    setItems(updatedItems);
  };

  const handleRemoveItem = (id: string) => {
    const updatedItems = removeFromCart(id);
    setItems(updatedItems);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setLocation("/checkout");
  };

  const total = getCartTotal(items);

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent side="right" className="w-96 sm:max-w-md" data-testid="cart-sidebar">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            Shopping Cart
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCartOpen(false)}
              data-testid="close-cart"
            >
              <X className="h-5 w-5" />
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto py-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center text-gray-500 mt-12">
                <p data-testid="empty-cart-message">Your cart is empty</p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center space-x-4 pb-4 border-b border-gray-200"
                  data-testid={`cart-item-${item.id}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded"
                    data-testid={`cart-item-image-${item.id}`}
                  />
                  <div className="flex-1">
                    <h4 className="font-medium" data-testid={`cart-item-name-${item.id}`}>
                      {item.name}
                    </h4>
                    {(item.selectedColor || item.selectedSize) && (
                      <p className="text-gray-600 text-sm" data-testid={`cart-item-variant-${item.id}`}>
                        {[item.selectedColor, item.selectedSize].filter(Boolean).join(", ")}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-300 rounded">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuantityChange(item.id, -1)}
                          disabled={item.quantity <= 1}
                          data-testid={`decrease-quantity-${item.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span
                          className="px-2 py-1 text-sm border-x border-gray-300"
                          data-testid={`cart-item-quantity-${item.id}`}
                        >
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuantityChange(item.id, 1)}
                          disabled={item.quantity >= item.stock}
                          data-testid={`increase-quantity-${item.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <span
                        className="font-semibold text-primary"
                        data-testid={`cart-item-price-${item.id}`}
                      >
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveItem(item.id)}
                    className="text-gray-400 hover:text-red-500"
                    data-testid={`remove-item-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          {items.length > 0 && (
            <div className="border-t border-gray-200 pt-6 space-y-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total:</span>
                <span className="text-primary" data-testid="cart-total">
                  ${total.toFixed(2)}
                </span>
              </div>
              <Button
                onClick={handleCheckout}
                className="w-full bg-primary text-white hover:bg-blue-700 transition-colors font-semibold py-3"
                data-testid="proceed-to-checkout"
              >
                Proceed to Checkout
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsCartOpen(false)}
                className="w-full"
                data-testid="continue-shopping"
              >
                Continue Shopping
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
