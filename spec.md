# Nanotic Platform

## Current State
Basic EV & Solar Marketplace with companies and products. No auth, no orders, no advanced features.

## Requested Changes (Diff)

### Add
- **Auth**: User registration and login with role-based access (admin vs user)
- **Orders**: Place orders for products, view my orders
- **Franchise**: Apply for franchise (name, city), view franchise list
- **Rentals/Vehicles**: Add vehicles, book a rental vehicle, view all rentals
- **AI Recommendations**: Static AI recommendation panel (battery health, service due, recommendation)
- **Admin Dashboard Stats**: Total users, total orders, total revenue

### Modify
- Companies: now requires auth (admin role) to add
- Products: now requires auth to add

### Remove
- Nothing removed

## Implementation Plan

### Backend (Motoko)
- `User` type: id, name, email, passwordHash, role (admin/user)
- `Company` type: id, name, category
- `Product` type: id, name, price (Nat), company
- `Order` type: id, userId, product, amount, status
- `Franchise` type: id, name, city
- `Vehicle` type: id, vehicle, price, status (Available/Booked)

**Functions:**
- `register(name, email, password)` -> Result
- `login(email, password)` -> Result<token>
- `addCompany(name, category)` -- admin only
- `getCompanies()` -> Company[]
- `addProduct(name, price, company)` -- auth required
- `getProducts()` -> Product[]
- `placeOrder(product, amount)` -- auth required
- `getMyOrders()` -- auth required
- `applyFranchise(name, city)` -> void
- `getFranchises()` -> Franchise[]
- `addVehicle(vehicle, price)` -- auth required
- `bookVehicle(id)` -- auth required
- `getVehicles()` -> Vehicle[]
- `getStats()` -> {users, orders, revenue} -- admin only
- `getAIRecommendation()` -> static recommendation object
- `getTracking()` -> static vehicle tracking info (vehicle id + simulated location)

### Frontend (React)
- Login / Register page
- Dashboard with sidebar navigation
- Companies tab (add + list)
- Products tab (add + list)
- Orders tab (place order + my orders)
- Franchise tab (apply + list)
- Rentals tab (add vehicle + book + list)
- AI tab (recommendation panel)
- Tracking tab (vehicle tracking panel with simulated live location)
- Admin Stats panel (visible to admin only)
