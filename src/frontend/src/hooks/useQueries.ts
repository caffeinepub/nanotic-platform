import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AIRecommendation,
  Company,
  FranchiseApplication,
  Order,
  Product,
  SparePart,
  Stats,
  Technician,
  TrackingInfo,
  UserProfile,
  UserRole,
  UserSummary,
  Vehicle,
} from "../backend.d";
import { useActor } from "./useActor";

// ─── Companies ─────────────────────────────────────────────────

export function useGetAllCompanies() {
  const { actor, isFetching } = useActor();
  return useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCompanies();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCompany() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      category,
    }: { name: string; category: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addCompany(name, category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
    },
  });
}

// ─── Products ──────────────────────────────────────────────────

export function useGetAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      price,
      companyName,
    }: {
      name: string;
      price: bigint;
      companyName: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addProduct(name, price, companyName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      amount,
    }: {
      productId: bigint;
      amount: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.placeOrder(productId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// ─── Orders ────────────────────────────────────────────────────

export function useGetMyOrders() {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllOrders() {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["all-orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateOrderStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-orders"] });
    },
  });
}

// ─── Franchise ─────────────────────────────────────────────────

export function useGetAllFranchises() {
  const { actor, isFetching } = useActor();
  return useQuery<FranchiseApplication[]>({
    queryKey: ["franchises"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFranchises();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApplyFranchise() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, city }: { name: string; city: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.applyFranchise(name, city);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["franchises"] });
    },
  });
}

export function useUpdateFranchiseStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateFranchiseStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["franchises"] });
    },
  });
}

// ─── Vehicles / Rentals ────────────────────────────────────────

export function useGetAllVehicles() {
  const { actor, isFetching } = useActor();
  return useQuery<Vehicle[]>({
    queryKey: ["vehicles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllVehicles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddVehicle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      price,
      imageUrl,
    }: {
      name: string;
      price: bigint;
      imageUrl: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addVehicle(name, price, imageUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    },
  });
}

export function useBookVehicle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.bookVehicle(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    },
  });
}

// ─── Technicians ───────────────────────────────────────────────

export function useGetAllTechnicians() {
  const { actor, isFetching } = useActor();
  return useQuery<Technician[]>({
    queryKey: ["technicians"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTechnicians();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTechniciansBySpecialty(specialty: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Technician[]>({
    queryKey: ["technicians", specialty],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTechniciansBySpecialty(specialty);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTechnician() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      specialty,
      location,
      experience,
    }: {
      name: string;
      specialty: string;
      location: string;
      experience: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addTechnician(name, specialty, location, experience);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
    },
  });
}

export function useBookTechnician() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.bookTechnician(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
    },
  });
}

// ─── Spare Parts ───────────────────────────────────────────────

export function useGetAllSpareParts() {
  const { actor, isFetching } = useActor();
  return useQuery<SparePart[]>({
    queryKey: ["spare-parts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSpareParts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSparePartsByCategory(category: string) {
  const { actor, isFetching } = useActor();
  return useQuery<SparePart[]>({
    queryKey: ["spare-parts", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSparePartsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useAddSparePart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      price,
      category,
      brand,
      stock,
    }: {
      name: string;
      price: bigint;
      category: string;
      brand: string;
      stock: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addSparePart(name, price, category, brand, stock);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spare-parts"] });
    },
  });
}

// ─── Users ─────────────────────────────────────────────────────

export function useGetAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserSummary[]>({
    queryKey: ["all-users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Tracking ──────────────────────────────────────────────────

export function useGetTrackingInfo() {
  const { actor, isFetching } = useActor();
  return useQuery<TrackingInfo>({
    queryKey: ["tracking"],
    queryFn: async () => {
      if (!actor) return { vehicle: "N/A", location: "Unknown" };
      return actor.getTrackingInfo();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

// ─── AI Recommendation ─────────────────────────────────────────

export function useGetAIRecommendation() {
  const { actor, isFetching } = useActor();
  return useQuery<AIRecommendation>({
    queryKey: ["ai-recommendation"],
    queryFn: async () => {
      if (!actor)
        return {
          service: "N/A",
          recommendation: "Connect to get AI insights",
          health: "Unknown",
        };
      return actor.getAIRecommendation();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Stats ─────────────────────────────────────────────────────

export function useGetStats() {
  const { actor, isFetching } = useActor();
  return useQuery<Stats | null>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["is-admin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── User Profile ──────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["caller-profile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["caller-profile"] });
    },
  });
}

// ─── Roles ─────────────────────────────────────────────────────

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["caller-role"],
    queryFn: async () => {
      if (!actor) return "guest" as UserRole;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Payment ───────────────────────────────────────────────────

export function useVerifyPayment() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (paymentId: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.verifyPayment(paymentId);
    },
  });
}

// ─── Workers ───────────────────────────────────────────────────

export function useGetAllWorkers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["workers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAvailableWorkersBySpecialty(specialty: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["workers-available", specialty],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableWorkersBySpecialty(specialty);
    },
    enabled: !!actor && !isFetching && !!specialty,
  });
}

export function useAddWorker() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      specialty,
      location,
      franchiseId,
    }: {
      name: string;
      specialty: string;
      location: string;
      franchiseId: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addWorker(name, specialty, location, franchiseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers"] });
    },
  });
}

export function useUpdateWorkerAvailability() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      available,
    }: { id: bigint; available: boolean }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateWorkerAvailability(id, available);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers"] });
    },
  });
}

// ─── Jobs ──────────────────────────────────────────────────────

export function useGetMyJobs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["my-jobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllJobs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["all-jobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobType,
      description,
      amount,
    }: {
      jobType: string;
      description: string;
      amount: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createJob(jobType, description, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-jobs"] });
    },
  });
}

export function useAutoAssignWorker() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.autoAssignWorker(jobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-jobs"] });
    },
  });
}

export function useUpdateJobStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      status,
    }: { jobId: bigint; status: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateJobStatus(jobId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["my-jobs"] });
    },
  });
}

export function useVerifyAndCompleteJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.verifyAndCompleteJob(jobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["payment-splits"] });
    },
  });
}

// ─── Payment Splits ────────────────────────────────────────────

export function useGetPaymentSplits() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["payment-splits"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPaymentSplits();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Hierarchy ─────────────────────────────────────────────────

export function useGetAllHierarchyNodes() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["hierarchy"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllHierarchyNodes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddHierarchyNode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      level,
      region,
      parentId,
    }: {
      name: string;
      level: string;
      region: string;
      parentId: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addHierarchyNode(name, level, region, parentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hierarchy"] });
    },
  });
}

// ─── College MoU ───────────────────────────────────────────────

export function useGetAllCollegeMoUs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["college-mous"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCollegeMoUs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCollegeMoU() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      collegeName,
      city,
    }: { collegeName: string; city: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addCollegeMoU(collegeName, city);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["college-mous"] });
    },
  });
}

export function useUpdateMoUStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateMoUStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["college-mous"] });
    },
  });
}

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEnrollStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      collegeId,
      email,
    }: {
      name: string;
      collegeId: bigint;
      email: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.enrollStudent(name, collegeId, email);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

export function useUpdateStudentStage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, stage }: { id: bigint; stage: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateStudentStage(id, stage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

// ─── Workforce ─────────────────────────────────────────────────

export function useApplyForWorkforce() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      skill,
      experience,
      location,
      appliedAt,
    }: {
      name: string;
      skill: string;
      experience: bigint;
      location: string;
      appliedAt: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.applyForWorkforce(
        name,
        skill,
        experience,
        location,
        appliedAt,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-workforce-application"] });
    },
  });
}

export function useGetMyWorkforceApplication() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["my-workforce-application"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyWorkforceApplication();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllWorkforceApplications() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["all-workforce-applications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkforceApplications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateWorkforceApplicationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateWorkforceApplicationStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["all-workforce-applications"],
      });
    },
  });
}

// ─── Support Tickets ───────────────────────────────────────────

export function useCreateSupportTicket() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      subject,
      message,
    }: { subject: string; message: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createSupportTicket(subject, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-support-tickets"] });
    },
  });
}

export function useGetMySupportTickets() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["my-support-tickets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMySupportTickets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllSupportTickets() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["all-support-tickets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSupportTickets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useResolveSupportTicket() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, response }: { id: bigint; response: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.resolveSupportTicket(id, response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-support-tickets"] });
    },
  });
}

// ─── Notifications ─────────────────────────────────────────────

export function useGetMyNotifications() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["my-notifications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyNotifications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUnreadCount() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["unread-count"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getUnreadCount();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useMarkNotificationRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.markNotificationRead(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.markAllNotificationsRead();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });
    },
  });
}
