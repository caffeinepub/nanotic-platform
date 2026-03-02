import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AIRecommendation,
  Company,
  FranchiseApplication,
  Order,
  Product,
  Stats,
  TrackingInfo,
  UserProfile,
  UserRole,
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
    mutationFn: async ({ name, price }: { name: string; price: bigint }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addVehicle(name, price);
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
