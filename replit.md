# Replit.md

## Overview

ModernStore is a full-stack e-commerce web application built with React and Express. It provides a complete online shopping experience with product browsing, cart management, order processing, and administrative capabilities. The application features a modern UI using shadcn/ui components, PostgreSQL database integration via Drizzle ORM, and email notifications for order confirmations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Context API for cart state and TanStack React Query for server state management
- **UI Components**: shadcn/ui design system built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript for API endpoints
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **Email Service**: Nodemailer for order confirmation emails
- **Development Setup**: Dual-mode server supporting both development (with Vite middleware) and production builds

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon Database as the serverless provider
- **Database Schema**: Four main entities - users, products, orders, and order items
- **Local Storage**: Browser localStorage for cart persistence
- **Session Management**: Server-side sessions stored in PostgreSQL

### API Design
- **RESTful Endpoints**: Standard HTTP methods for CRUD operations
- **Product Management**: GET /api/products (with optional category filtering), product CRUD operations
- **Order Processing**: POST /api/checkout for order creation with customer validation
- **Admin Interface**: Dedicated endpoints for product management and order status updates
- **Error Handling**: Centralized error middleware with proper HTTP status codes

### Authentication & Authorization
- **Current State**: Basic infrastructure in place with user schema and session management
- **Session Storage**: PostgreSQL-backed sessions with configurable expiration
- **Password Handling**: Bcrypt integration ready for secure password hashing
- **Admin Access**: Basic admin interface without authentication (development mode)

### Key Design Patterns
- **Monorepo Structure**: Shared schema and types between client and server
- **Memory Storage Fallback**: In-memory storage implementation for development without database
- **Component Composition**: Modular React components with clear separation of concerns
- **Type Safety**: End-to-end TypeScript with shared interfaces and Zod validation
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Database toolkit with PostgreSQL dialect
- **connect-pg-simple**: PostgreSQL session store for Express

### UI & Styling
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library

### Development & Build Tools
- **Vite**: Frontend build tool with development server
- **TypeScript**: Static type checking
- **ESBuild**: JavaScript bundler for server builds
- **PostCSS**: CSS processing with Autoprefixer

### Communication & Notifications
- **Nodemailer**: Email sending capability for order confirmations
- **SMTP Configuration**: Supports Gmail and custom SMTP servers

### Form Handling & Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation for forms and API endpoints
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### Additional Libraries
- **TanStack React Query**: Server state management and caching
- **Wouter**: Lightweight router for React
- **date-fns**: Date manipulation and formatting
- **class-variance-authority**: Utility for conditional CSS classes