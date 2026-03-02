import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Order {
    id: bigint;
    status: string;
    user: Principal;
    productId: bigint;
    amount: bigint;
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
export interface FranchiseApplication {
    id: bigint;
    city: string;
    name: string;
}
export interface TrackingInfo {
    vehicle: string;
    location: string;
}
export interface Stats {
    totalOrders: bigint;
    totalUsers: bigint;
    totalRevenue: bigint;
}
export interface PaymentStatus {
    status: string;
    message: string;
}
export interface Vehicle {
    id: bigint;
    status: string;
    name: string;
    price: bigint;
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
    addVehicle(name: string, price: bigint): Promise<void>;
    applyFranchise(name: string, city: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookVehicle(id: bigint): Promise<void>;
    getAIRecommendation(): Promise<AIRecommendation>;
    getAllCompanies(): Promise<Array<Company>>;
    getAllFranchises(): Promise<Array<FranchiseApplication>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllVehicles(): Promise<Array<Vehicle>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyOrders(): Promise<Array<Order>>;
    getStats(): Promise<Stats>;
    getTrackingInfo(): Promise<TrackingInfo>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(productId: bigint, amount: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    verifyPayment(_paymentId: string): Promise<PaymentStatus>;
}
