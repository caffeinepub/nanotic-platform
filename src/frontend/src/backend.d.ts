import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FranchiseApplication {
    id: bigint;
    status: string;
    city: string;
    name: string;
}
export interface Stats {
    totalOrders: bigint;
    totalUsers: bigint;
    totalRevenue: bigint;
}
export interface SparePart {
    id: bigint;
    name: string;
    stock: bigint;
    category: string;
    brand: string;
    price: bigint;
}
export interface Order {
    id: bigint;
    status: string;
    user: Principal;
    productId: bigint;
    amount: bigint;
}
export interface Technician {
    id: bigint;
    name: string;
    available: boolean;
    experience: bigint;
    specialty: string;
    location: string;
}
export interface Vehicle {
    id: bigint;
    status: string;
    name: string;
    imageUrl: string;
    price: bigint;
}
export interface Company {
    name: string;
    category: string;
}
export interface AIRecommendation {
    service: string;
    recommendation: string;
    health: string;
}
export interface UserSummary {
    principal: Principal;
    name: string;
}
export interface TrackingInfo {
    vehicle: string;
    location: string;
}
export interface PaymentStatus {
    status: string;
    message: string;
}
export interface Product {
    id: bigint;
    name: string;
    companyName: string;
    price: bigint;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCompany(name: string, category: string): Promise<void>;
    addProduct(name: string, price: bigint, companyName: string): Promise<void>;
    addSparePart(name: string, price: bigint, category: string, brand: string, stock: bigint): Promise<void>;
    addTechnician(name: string, specialty: string, location: string, experience: bigint): Promise<void>;
    addVehicle(name: string, price: bigint, imageUrl: string): Promise<void>;
    applyFranchise(name: string, city: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookTechnician(id: bigint): Promise<void>;
    bookVehicle(id: bigint): Promise<void>;
    getAIRecommendation(): Promise<AIRecommendation>;
    getAllCompanies(): Promise<Array<Company>>;
    getAllFranchises(): Promise<Array<FranchiseApplication>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllSpareParts(): Promise<Array<SparePart>>;
    getAllTechnicians(): Promise<Array<Technician>>;
    getAllUsers(): Promise<Array<UserSummary>>;
    getAllVehicles(): Promise<Array<Vehicle>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyOrders(): Promise<Array<Order>>;
    getSparePartsByCategory(category: string): Promise<Array<SparePart>>;
    getStats(): Promise<Stats>;
    getTechniciansBySpecialty(specialty: string): Promise<Array<Technician>>;
    getTrackingInfo(): Promise<TrackingInfo>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(productId: bigint, amount: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateFranchiseStatus(id: bigint, status: string): Promise<void>;
    updateOrderStatus(id: bigint, status: string): Promise<void>;
    verifyPayment(_paymentId: string): Promise<PaymentStatus>;
}
