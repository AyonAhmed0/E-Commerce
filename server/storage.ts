import { type User, type InsertUser, type Product, type InsertProduct, type Order, type InsertOrder, type OrderItem, type InsertOrderItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Products
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  getProductsByCategory(category: string): Promise<Product[]>;
  
  // Orders
  getAllOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  
  // Order Items
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private orderItems: Map<string, OrderItem> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed some initial products
    const products: Product[] = [
      {
        id: "1",
        name: "Premium Wireless Headphones",
        description: "High-quality audio experience with noise cancellation, 30-hour battery life, and exceptional comfort for all-day wear.",
        price: "299.00",
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1583394838336-acd977736f90?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1484704849700-f032a568e944?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 45,
        colors: ["black", "white", "blue"],
        sizes: ["standard", "large"],
        isActive: true,
        sku: "WH001",
        createdAt: new Date(),
      },
      {
        id: "2",
        name: "Organic Cotton T-Shirt",
        description: "Comfortable everyday wear made from premium organic cotton. Soft, breathable, and perfect for casual occasions.",
        price: "29.00",
        category: "Fashion",
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 120,
        colors: ["blue", "white", "black", "gray"],
        sizes: ["xs", "s", "m", "l", "xl"],
        isActive: true,
        sku: "TS002",
        createdAt: new Date(),
      },
      {
        id: "3",
        name: "Modern Table Lamp",
        description: "Elegant lighting solution with adjustable brightness. Perfect for home office or bedroom ambiance.",
        price: "89.00",
        category: "Home & Decor",
        imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 30,
        colors: ["black", "white", "brass"],
        sizes: [],
        isActive: true,
        sku: "TL003",
        createdAt: new Date(),
      },
      {
        id: "4",
        name: "Latest Smartphone",
        description: "Advanced technology with cutting-edge features. High-performance processor, excellent camera, and long battery life.",
        price: "799.00",
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 25,
        colors: ["black", "blue", "silver"],
        sizes: [],
        isActive: true,
        sku: "SP004",
        createdAt: new Date(),
      },
      {
        id: "5",
        name: "Designer Jeans",
        description: "Premium denim quality with perfect fit. Durable construction and timeless style for everyday wear.",
        price: "129.00",
        category: "Fashion",
        imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 75,
        colors: ["blue", "black", "gray"],
        sizes: ["28", "30", "32", "34", "36", "38"],
        isActive: true,
        sku: "DJ005",
        createdAt: new Date(),
      },
      {
        id: "6",
        name: "Decorative Plant",
        description: "Fresh home accent that brings life to any space. Low maintenance and perfect for indoor environments.",
        price: "45.00",
        category: "Home & Decor",
        imageUrl: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1485955900006-10f4d324d411?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 50,
        colors: [],
        sizes: ["small", "medium", "large"],
        isActive: true,
        sku: "DP006",
        createdAt: new Date(),
      },
      {
        id: "7",
        name: "Smart Watch",
        description: "Fitness and connectivity in one device. Track your health, receive notifications, and stay connected.",
        price: "349.00",
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 35,
        colors: ["black", "silver", "gold"],
        sizes: ["38mm", "42mm"],
        isActive: true,
        sku: "SW007",
        createdAt: new Date(),
      },
      {
        id: "8",
        name: "Abstract Wall Art",
        description: "Modern home decoration that adds personality to your space. High-quality print with elegant framing.",
        price: "159.00",
        category: "Home & Decor",
        imageUrl: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        galleryImages: [
          "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        stock: 20,
        colors: [],
        sizes: ["small", "medium", "large"],
        isActive: true,
        sku: "WA008",
        createdAt: new Date(),
      },
    ];

    products.forEach(product => {
      this.products.set(product.id, product);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Product methods
  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => product.isActive);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      createdAt: new Date(),
      colors: insertProduct.colors || null,
      sizes: insertProduct.sizes || null,
      galleryImages: insertProduct.galleryImages || null,
      stock: insertProduct.stock || 0,
      isActive: insertProduct.isActive ?? true,
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const product = this.products.get(id);
    if (!product) return false;

    // Soft delete - mark as inactive
    const updatedProduct = { ...product, isActive: false };
    this.products.set(id, updatedProduct);
    return true;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values())
      .filter(product => product.category === category && product.isActive);
  }

  // Order methods
  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      createdAt: new Date(),
      status: insertOrder.status || "pending",
      paymentMethod: insertOrder.paymentMethod || "cod",
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder = { ...order, status };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Order items methods
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values())
      .filter(item => item.orderId === orderId);
  }

  async createOrderItem(insertItem: InsertOrderItem): Promise<OrderItem> {
    const id = randomUUID();
    const orderItem: OrderItem = { 
      ...insertItem, 
      id,
      selectedColor: insertItem.selectedColor || null,
      selectedSize: insertItem.selectedSize || null,
    };
    this.orderItems.set(id, orderItem);
    return orderItem;
  }
}

export const storage = new MemStorage();
