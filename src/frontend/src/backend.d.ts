import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Student {
    id: bigint;
    name: string;
    email: string;
    stage: string;
    collegeId: bigint;
}
export interface Product {
    id: bigint;
    name: string;
    companyName: string;
    price: bigint;
}
export interface FranchiseApplication {
    id: bigint;
    status: string;
    city: string;
    name: string;
}
export interface Stats {
    totalRevenueINR: bigint;
    completedJobs: bigint;
    totalOrders: bigint;
    totalPaymentReleased: bigint;
    totalWorkers: bigint;
    totalJobs: bigint;
    totalUsers: bigint;
    pendingJobs: bigint;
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
export interface Vehicle {
    id: bigint;
    status: string;
    name: string;
    imageUrl: string;
    price: bigint;
}
export interface Technician {
    id: bigint;
    name: string;
    available: boolean;
    experience: bigint;
    specialty: string;
    location: string;
}
export interface Order {
    id: bigint;
    status: string;
    user: Principal;
    productId: bigint;
    amount: bigint;
}
export interface WorkforceApplication {
    id: bigint;
    status: string;
    applicant: Principal;
    appliedAt: string;
    name: string;
    experience: bigint;
    skill: string;
    location: string;
}
export interface Company {
    name: string;
    category: string;
}
export interface Job {
    id: bigint;
    status: string;
    workerId: bigint;
    jobType: string;
    description: string;
    paymentHeld: boolean;
    customerId: Principal;
    amount: bigint;
}
export interface HierarchyNode {
    id: bigint;
    region: string;
    name: string;
    level: string;
    parentId: bigint;
}
export interface CollegeMoU {
    id: bigint;
    status: string;
    city: string;
    collegeName: string;
    studentsEnrolled: bigint;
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
export interface PaymentSplit {
    id: bigint;
    jobId: bigint;
    franchiseAmount: bigint;
    workerAmount: bigint;
    released: boolean;
    companyAmount: bigint;
}
export interface Notification {
    id: bigint;
    userId: Principal;
    read: boolean;
    message: string;
    category: string;
}
export interface PaymentStatus {
    status: string;
    message: string;
}
export interface Worker {
    id: bigint;
    name: string;
    available: boolean;
    specialty: string;
    earnings: bigint;
    rating: bigint;
    location: string;
    franchiseId: bigint;
}
export interface UserProfile {
    name: string;
}
export interface SupportTicket {
    id: bigint;
    status: string;
    subject: string;
    userId: Principal;
    message: string;
    response: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCollegeMoU(collegeName: string, city: string): Promise<void>;
    addCompany(name: string, category: string): Promise<void>;
    addHierarchyNode(name: string, level: string, region: string, parentId: bigint): Promise<void>;
    addNotification(userId: Principal, message: string, category: string): Promise<void>;
    addProduct(name: string, price: bigint, companyName: string): Promise<void>;
    addSparePart(name: string, price: bigint, category: string, brand: string, stock: bigint): Promise<void>;
    addTechnician(name: string, specialty: string, location: string, experience: bigint): Promise<void>;
    addVehicle(name: string, price: bigint, imageUrl: string): Promise<void>;
    addWorker(name: string, specialty: string, location: string, franchiseId: bigint): Promise<void>;
    applyForWorkforce(name: string, skill: string, experience: bigint, location: string, appliedAt: string): Promise<void>;
    applyFranchise(name: string, city: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    autoAssignWorker(jobId: bigint): Promise<void>;
    bookTechnician(id: bigint): Promise<void>;
    bookVehicle(id: bigint): Promise<void>;
    createJob(jobType: string, description: string, amount: bigint): Promise<void>;
    createSupportTicket(subject: string, message: string): Promise<void>;
    enrollStudent(name: string, collegeId: bigint, email: string): Promise<void>;
    getAIRecommendation(): Promise<AIRecommendation>;
    getAllCollegeMoUs(): Promise<Array<CollegeMoU>>;
    getAllCompanies(): Promise<Array<Company>>;
    getAllFranchises(): Promise<Array<FranchiseApplication>>;
    getAllHierarchyNodes(): Promise<Array<HierarchyNode>>;
    getAllJobs(): Promise<Array<Job>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllSpareParts(): Promise<Array<SparePart>>;
    getAllStudents(): Promise<Array<Student>>;
    getAllSupportTickets(): Promise<Array<SupportTicket>>;
    getAllTechnicians(): Promise<Array<Technician>>;
    getAllUsers(): Promise<Array<UserSummary>>;
    getAllVehicles(): Promise<Array<Vehicle>>;
    getAllWorkers(): Promise<Array<Worker>>;
    getAllWorkforceApplications(): Promise<Array<WorkforceApplication>>;
    getAvailableWorkersBySpecialty(specialty: string): Promise<Array<Worker>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChildNodes(parentId: bigint): Promise<Array<HierarchyNode>>;
    getJobPaymentSplit(jobId: bigint): Promise<PaymentSplit | null>;
    getMyJobs(): Promise<Array<Job>>;
    getMyNotifications(): Promise<Array<Notification>>;
    getMyOrders(): Promise<Array<Order>>;
    getMySupportTickets(): Promise<Array<SupportTicket>>;
    getMyWorkforceApplication(): Promise<WorkforceApplication | null>;
    getNodesByLevel(level: string): Promise<Array<HierarchyNode>>;
    getPaymentSplits(): Promise<Array<PaymentSplit>>;
    getSparePartsByCategory(category: string): Promise<Array<SparePart>>;
    getStats(): Promise<Stats>;
    getStudentsByCollege(collegeId: bigint): Promise<Array<Student>>;
    getTechniciansBySpecialty(specialty: string): Promise<Array<Technician>>;
    getTrackingInfo(): Promise<TrackingInfo>;
    getUnreadCount(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWorkerJobs(workerId: bigint): Promise<Array<Job>>;
    isCallerAdmin(): Promise<boolean>;
    markAllNotificationsRead(): Promise<void>;
    markNotificationRead(id: bigint): Promise<void>;
    placeOrder(productId: bigint, amount: bigint): Promise<void>;
    resolveSupportTicket(id: bigint, response: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateFranchiseStatus(id: bigint, status: string): Promise<void>;
    updateJobStatus(jobId: bigint, status: string): Promise<void>;
    updateMoUStatus(id: bigint, status: string): Promise<void>;
    updateOrderStatus(id: bigint, status: string): Promise<void>;
    updateStudentStage(id: bigint, stage: string): Promise<void>;
    updateWorkerAvailability(id: bigint, available: boolean): Promise<void>;
    updateWorkerEarnings(id: bigint, amount: bigint): Promise<void>;
    updateWorkforceApplicationStatus(id: bigint, status: string): Promise<void>;
    verifyAndCompleteJob(jobId: bigint): Promise<void>;
    verifyPayment(_paymentId: string): Promise<PaymentStatus>;
}
