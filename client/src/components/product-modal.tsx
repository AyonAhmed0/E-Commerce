import { Product } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useContext } from "react";
import { CartContext } from "@/App";
import { addToCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { Minus, Plus, Star, Truck, RotateCcw, Shield } from "lucide-react";

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { setItems } = useContext(CartContext);
  const { toast } = useToast();

  if (!product) return null;

  const images = product.galleryImages?.length ? product.galleryImages : [product.imageUrl];

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast({
        title: "Out of Stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    if (product.colors?.length && !selectedColor) {
      toast({
        title: "Please select a color",
        description: "Choose a color before adding to cart.",
        variant: "destructive",
      });
      return;
    }

    if (product.sizes?.length && !selectedSize) {
      toast({
        title: "Please select a size",
        description: "Choose a size before adding to cart.",
        variant: "destructive",
      });
      return;
    }

    const updatedItems = addToCart({
      productId: product.id,
      name: product.name,
      price: parseFloat(product.price),
      imageUrl: product.imageUrl,
      quantity,
      selectedColor: selectedColor || undefined,
      selectedSize: selectedSize || undefined,
      stock: product.stock,
    });
    
    setItems(updatedItems);
    toast({
      title: "Added to Cart",
      description: `${quantity} x ${product.name} has been added to your cart.`,
    });
    onClose();
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, Math.min(quantity + delta, product.stock)));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto" data-testid="product-modal">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4">
          {/* Product Images */}
          <div className="space-y-4">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-96 object-cover rounded-lg"
              data-testid="product-main-image"
            />
            
            {images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {images.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className={`w-20 h-20 object-cover rounded cursor-pointer border-2 ${
                      selectedImage === index ? "border-primary" : "border-transparent hover:border-primary"
                    }`}
                    onClick={() => setSelectedImage(index)}
                    data-testid={`product-thumbnail-${index}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold mb-4" data-testid="product-modal-title">
                {product.name}
              </DialogTitle>
            </DialogHeader>

            <div className="flex items-center mb-4">
              <div className="flex text-yellow-400 mr-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <span className="text-gray-600">(127 reviews)</span>
            </div>

            <p className="text-4xl font-bold text-primary mb-6" data-testid="product-modal-price">
              ${product.price}
            </p>

            <p className="text-gray-700 mb-6" data-testid="product-modal-description">
              {product.description}
            </p>

            {/* Product Variations */}
            <div className="space-y-4 mb-6">
              {product.colors?.length && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                  <Select value={selectedColor} onValueChange={setSelectedColor} data-testid="color-select">
                    <SelectTrigger>
                      <SelectValue placeholder="Select a color" />
                    </SelectTrigger>
                    <SelectContent>
                      {product.colors.map((color) => (
                        <SelectItem key={color} value={color}>
                          {color.charAt(0).toUpperCase() + color.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {product.sizes?.length && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
                  <Select value={selectedSize} onValueChange={setSelectedSize} data-testid="size-select">
                    <SelectTrigger>
                      <SelectValue placeholder="Select a size" />
                    </SelectTrigger>
                    <SelectContent>
                      {product.sizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size.toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Quantity and Add to Cart */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  data-testid="quantity-decrease"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-4 py-2 border-x border-gray-300" data-testid="quantity-display">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock}
                  data-testid="quantity-increase"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 bg-primary text-white hover:bg-blue-700 transition-colors font-semibold py-3"
                data-testid="modal-add-to-cart"
              >
                Add to Cart
              </Button>
            </div>

            {/* Product Features */}
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center">
                <Truck className="h-4 w-4 text-accent mr-2" />
                Free shipping on orders over $50
              </div>
              <div className="flex items-center">
                <RotateCcw className="h-4 w-4 text-accent mr-2" />
                30-day return policy
              </div>
              <div className="flex items-center">
                <Shield className="h-4 w-4 text-accent mr-2" />
                2-year warranty
              </div>
            </div>

            <div className="mt-4 text-sm text-gray-500">
              Stock: {product.stock} available
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
