import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema, insertOrderSchema, insertOrderItemSchema } from "@shared/schema";
import nodemailer from "nodemailer";
import { z } from "zod";

// Discord webhook function
async function sendDiscordNotification(order: any, orderItems: any[]) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    const itemsList = orderItems.map(item => `• ${item.quantity}x Product ID: ${item.productId}`).join('\n');
    
    const embed = {
      title: "🛒 New Order Received!",
      color: 0x00ff00,
      fields: [
        { name: "Order ID", value: order.id, inline: true },
        { name: "Customer", value: order.customerName, inline: true },
        { name: "Total", value: `$${order.total}`, inline: true },
        { name: "Items", value: itemsList || "No items", inline: false },
        { name: "Payment Method", value: order.paymentMethod, inline: true },
        { name: "Email", value: order.customerEmail, inline: true },
      ],
      timestamp: new Date().toISOString(),
    };

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed] }),
    });
  } catch (error) {
    console.error('Discord notification failed:', error);
  }
}

// WhatsApp notification function
async function sendWhatsAppNotification(order: any, orderItems: any[]) {
  const whatsappToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const ownerPhone = process.env.OWNER_WHATSAPP_NUMBER;
  
  if (!whatsappToken || !phoneNumberId || !ownerPhone) return;

  try {
    const itemsList = orderItems.map(item => `• ${item.quantity}x Product ID: ${item.productId}`).join('\n');
    
    const message = `🛒 *New Order Alert!*\n\n` +
      `*Order ID:* ${order.id}\n` +
      `*Customer:* ${order.customerName}\n` +
      `*Email:* ${order.customerEmail}\n` +
      `*Phone:* ${order.customerPhone}\n` +
      `*Total:* $${order.total}\n` +
      `*Payment:* ${order.paymentMethod}\n\n` +
      `*Items:*\n${itemsList}\n\n` +
      `*Address:*\n${order.shippingAddress}, ${order.city}, ${order.state} ${order.zipCode}`;

    await fetch(`https://graph.facebook.com/v17.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${whatsappToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: ownerPhone,
        type: 'text',
        text: { body: message },
      }),
    });
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
  }
}

const checkoutSchema = z.object({
  customerInfo: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Valid email is required"),
    phone: z.string().min(10, "Phone number is required"),
    address: z.string().min(1, "Address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    zipCode: z.string().min(5, "ZIP code is required"),
  }),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1),
    selectedColor: z.string().optional(),
    selectedSize: z.string().optional(),
  })),
  paymentMethod: z.string().default("cod"),
});

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || "",
    pass: process.env.EMAIL_PASS || "",
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const { category } = req.query;
      let products;
      
      if (category && typeof category === "string") {
        products = await storage.getProductsByCategory(category);
      } else {
        products = await storage.getAllProducts();
      }
      
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const validatedData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, validatedData);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Order routes
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      const items = await storage.getOrderItems(req.params.id);
      res.json({ ...order, items });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.post("/api/checkout", async (req, res) => {
    try {
      const validatedData = checkoutSchema.parse(req.body);
      const { customerInfo, items, paymentMethod } = validatedData;

      // Calculate totals
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        const product = await storage.getProduct(item.productId);
        if (!product) {
          return res.status(400).json({ message: `Product ${item.productId} not found` });
        }
        
        if (product.stock < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
        }

        const itemTotal = parseFloat(product.price) * item.quantity;
        subtotal += itemTotal;

        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
        });
      }

      const tax = subtotal * 0.08; // 8% tax
      const total = subtotal + tax;

      // Create order
      const order = await storage.createOrder({
        customerName: `${customerInfo.firstName} ${customerInfo.lastName}`,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
        shippingAddress: customerInfo.address,
        city: customerInfo.city,
        state: customerInfo.state,
        zipCode: customerInfo.zipCode,
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        status: "pending",
        paymentMethod,
      });

      // Create order items
      for (const item of orderItems) {
        await storage.createOrderItem({
          orderId: order.id,
          ...item,
        });

        // Update product stock
        const product = await storage.getProduct(item.productId);
        if (product) {
          await storage.updateProduct(item.productId, {
            stock: product.stock - item.quantity,
          });
        }
      }

      // Send email confirmation
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM || "noreply@modernstore.com",
          to: customerInfo.email,
          subject: `Order Confirmation - ${order.id}`,
          html: `
            <h2>Thank you for your order!</h2>
            <p>Dear ${customerInfo.firstName},</p>
            <p>Your order has been successfully placed. Here are the details:</p>
            <p><strong>Order ID:</strong> ${order.id}</p>
            <p><strong>Total:</strong> $${total.toFixed(2)}</p>
            <p><strong>Payment Method:</strong> Cash on Delivery</p>
            <p>We'll notify you when your order ships.</p>
            <p>Thank you for shopping with ModernStore!</p>
          `,
        });
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
      }

      // Send Discord notification to owner
      try {
        await sendDiscordNotification(order, orderItems);
      } catch (discordError) {
        console.error("Failed to send Discord notification:", discordError);
      }

      // Send WhatsApp notification to owner
      try {
        await sendWhatsAppNotification(order, orderItems);
      } catch (whatsappError) {
        console.error("Failed to send WhatsApp notification:", whatsappError);
      }

      res.status(201).json({ order, message: "Order placed successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid order data", errors: error.errors });
      }
      console.error("Checkout error:", error);
      res.status(500).json({ message: "Failed to process order" });
    }
  });

  app.put("/api/orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Stats endpoint for admin dashboard
  app.get("/api/stats", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      const orders = await storage.getAllOrders();
      
      const totalProducts = products.length;
      const totalOrders = orders.length;
      const pendingOrders = orders.filter(order => order.status === "pending").length;
      const revenue = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);
      
      res.json({
        totalProducts,
        totalOrders,
        pendingOrders,
        revenue: revenue.toFixed(2),
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
