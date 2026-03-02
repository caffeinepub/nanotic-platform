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
  return useQuery<Stats>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor)
        return {
          totalOrders: BigInt(0),
          totalUsers: BigInt(0),
          totalRevenue: BigInt(0),
        };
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
