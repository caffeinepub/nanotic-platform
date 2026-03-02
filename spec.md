# Nanotic Platform - Full Upgrade v2

## Current State

Nanotic EV & Solar marketplace with: Auth, Companies, Products, Orders, Franchise, Rentals, Tracking, AI Advisor, Payment, Stats. Backend now upgraded with blob-storage, getAllOrders, updateOrderStatus, getAllUsers, updateFranchiseStatus, vehicle imageUrl, franchise status. Frontend still has 10 issues unfixed, and all products/spare-parts/technicians are mixed together with no separation by category.

## Requested Changes (Diff)

### Add
- **Solar Section** (new nav): Solar products list + Solar technicians (list/book)
- **EV Section** (new nav): EV products list + EV technicians (list/book)
- **Spare Parts Section** (new nav): spare parts for EV and Solar, filterable, search, add (admin only)
- **Technician data type**: id, name, specialty (Solar/EV), location, experience (years), available (bool)
- **SparePart data type**: id, name, price, category (EV/Solar), brand, stock (Nat)
- **Backend functions**: addTechnician (admin), getAllTechnicians, getTechniciansBySpecialty, bookTechnician, addSparePart (admin), getAllSpareParts, getSparePartsByCategory
- **Admin Panel** section (admin-only nav): tabs for Users, All Orders, Franchise status management
- **Dashboard charts**: recharts BarChart for orders and revenue
- **Role badge** in sidebar
- **Vehicle image upload** UI (blob-storage)

### Modify
- **CompaniesSection**: show Add form only to admins
- **ProductsSection**: show Add form only to admins; all users can order; add search + company filter
- **RentalsSection**: show Add Vehicle form only to admins; add search + status filter; add image upload
- **OrdersSection**: show product name instead of productId
- **FranchiseSection**: show status badge (Pending/Approved/Rejected) on each application
- **App.tsx**: Add Solar, EV, Spare Parts, Admin nav items; show role badge in sidebar profile

### Remove
- Nothing removed

## Implementation Plan

1. **Backend**: New generate with Technician, SparePart types and all CRUD. Keep all existing APIs.
2. **useQueries.ts**: Add hooks for all new backend functions + getAllOrders, updateOrderStatus, getAllUsers, updateFranchiseStatus.
3. **SolarSection.tsx**: Solar products (filtered) + Solar technician cards with book button.
4. **EVSection.tsx**: EV products (filtered) + EV technician cards with book button.
5. **SparePartsSection.tsx**: Spare parts grid with category filter, search, add form (admin).
6. **AdminSection.tsx**: 3 tabs - Users (role assign), All Orders (status update), Franchise (approve/reject).
7. **DashboardSection**: Add recharts BarChart, role-aware stats.
8. **ProductsSection**: isAdmin guard on add form + search + company filter.
9. **RentalsSection**: isAdmin guard + search/filter + image upload UI.
10. **CompaniesSection**: isAdmin guard on add form.
11. **FranchiseSection**: status badge on each application.
12. **OrdersSection**: resolve product name from products list.
13. **App.tsx**: New nav items (Solar, EV, Spare Parts, Admin). Role badge in sidebar.
