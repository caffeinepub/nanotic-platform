import { Toaster } from "@/components/ui/sonner";
import {
  Activity,
  Bell,
  Bot,
  Briefcase,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  GitBranch,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Shield,
  ShoppingCart,
  Store,
  Sun,
  User,
  UserPlus,
  Users,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import AIAdvisorSection from "./components/AIAdvisorSection";
import AdminSection from "./components/AdminSection";
import CollegeMoUSection from "./components/CollegeMoUSection";
import CompaniesSection from "./components/CompaniesSection";
import DashboardSection from "./components/DashboardSection";
import EVSection from "./components/EVSection";
import FranchiseSection from "./components/FranchiseSection";
import HierarchySection from "./components/HierarchySection";
import JobsSection from "./components/JobsSection";
import LoginPage from "./components/LoginPage";
import NotificationsSection from "./components/NotificationsSection";
import OrdersSection from "./components/OrdersSection";
import PaymentSection from "./components/PaymentSection";
import ProductsSection from "./components/ProductsSection";
import ProfileSetupModal from "./components/ProfileSetupModal";
import RentalsSection from "./components/RentalsSection";
import SolarSection from "./components/SolarSection";
import SparePartsSection from "./components/SparePartsSection";
import SupportSection from "./components/SupportSection";
import TrackingSection from "./components/TrackingSection";
import WorkersSection from "./components/WorkersSection";
import WorkforceSection from "./components/WorkforceSection";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useGetCallerUserRole,
  useGetUnreadCount,
  useIsAdmin,
  useSaveCallerUserProfile,
} from "./hooks/useQueries";

type Section =
  | "dashboard"
  | "solar"
  | "ev"
  | "spare-parts"
  | "companies"
  | "products"
  | "orders"
  | "franchise"
  | "rentals"
  | "tracking"
  | "ai"
  | "payment"
  | "workers"
  | "jobs"
  | "hierarchy"
  | "college-mou"
  | "workforce"
  | "support"
  | "notifications"
  | "admin";

const BASE_NAV_ITEMS: {
  id: Section;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "solar", label: "Solar Energy", icon: Sun },
  { id: "ev", label: "Electric Vehicles", icon: Zap },
  { id: "spare-parts", label: "Spare Parts", icon: Wrench },
  { id: "companies", label: "Companies", icon: Building2 },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "My Orders", icon: ShoppingCart },
  { id: "franchise", label: "Franchise", icon: Store },
  { id: "rentals", label: "Rentals", icon: Car },
  { id: "tracking", label: "Tracking", icon: MapPin },
  { id: "ai", label: "AI Advisor", icon: Bot },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "workers", label: "Workers", icon: Users },
  { id: "jobs", label: "Jobs", icon: Briefcase },
  { id: "hierarchy", label: "Hierarchy", icon: GitBranch },
  { id: "college-mou", label: "College MoU", icon: GraduationCap },
  { id: "workforce", label: "Join Workforce", icon: UserPlus },
  { id: "support", label: "Support", icon: HelpCircle },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "admin", label: "Admin Panel", icon: Shield, adminOnly: true },
];

const ROLE_BADGE_CLASSES: Record<string, string> = {
  admin: "bg-destructive/10 text-destructive border border-destructive/30",
  user: "bg-primary/10 text-primary border border-primary/20",
  guest: "bg-muted text-muted-foreground border border-border",
};

export default function App() {
  const { identity, isInitializing, clear } = useInternetIdentity();
  const [activeSection, setActiveSection] = useState<Section>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);

  const isAuthenticated = !!identity;

  const { data: userProfile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const { data: isAdmin } = useIsAdmin();
  const { data: userRole } = useGetCallerUserRole();
  const { data: unreadCount = BigInt(0) } = useGetUnreadCount();

  useEffect(() => {
    if (!profileLoading && isAuthenticated) {
      if (userProfile?.name) {
        setProfileName(userProfile.name);
      }
      setProfileChecked(true);
    }
    if (!isAuthenticated) {
      setProfileChecked(false);
      setProfileName(null);
    }
  }, [userProfile, profileLoading, isAuthenticated]);

  const handleProfileComplete = (name: string) => {
    setProfileName(name);
    setProfileChecked(true);
  };

  const handleNavClick = (id: Section) => {
    setActiveSection(id);
    setSidebarOpen(false);
  };

  // Filter nav items: hide adminOnly items unless user is admin
  const visibleNavItems = BASE_NAV_ITEMS.filter(
    (item) => !item.adminOnly || isAdmin,
  );

  // Show login page
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: i * 0.2,
                }}
                className="w-1.5 h-1.5 rounded-full bg-primary"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Toaster position="top-right" />
      </>
    );
  }

  // Need to check profile
  if (profileLoading && !profileChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{
                duration: 1,
                repeat: Number.POSITIVE_INFINITY,
                delay: i * 0.2,
              }}
              className="w-1.5 h-1.5 rounded-full bg-primary"
            />
          ))}
        </div>
      </div>
    );
  }

  // Show profile setup if no name
  if (profileChecked && !profileName) {
    return (
      <>
        <ProfileSetupModal onComplete={handleProfileComplete} />
        <Toaster position="top-right" />
      </>
    );
  }

  const activeNavItem = visibleNavItems.find((n) => n.id === activeSection);
  const roleBadgeClass =
    ROLE_BADGE_CLASSES[userRole as string] ?? ROLE_BADGE_CLASSES.guest;

  const unreadNum = Number(unreadCount);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 64 : 240 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar border-r border-sidebar-border overflow-hidden
          lg:relative lg:translate-x-0 transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Sidebar Header */}
        <div
          className={`flex items-center gap-3 px-4 py-4 border-b border-sidebar-border flex-shrink-0 ${sidebarCollapsed ? "justify-center" : ""}`}
        >
          <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <p className="font-display font-bold text-sidebar-foreground text-base leading-none whitespace-nowrap">
                  Nanotic
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5 tracking-widest uppercase whitespace-nowrap">
                  EV &amp; Solar
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Mobile close */}
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto text-muted-foreground hover:text-foreground lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav Items */}
        <nav
          className="flex-1 overflow-y-auto py-3 scrollbar-thin"
          aria-label="Main navigation"
        >
          <ul className="space-y-0.5 px-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const isNotif = item.id === "notifications";
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    data-ocid={`nav.${item.id}.link`}
                    className={`
                      w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all
                      ${
                        isActive
                          ? "sidebar-item-active text-sidebar-primary font-semibold neon-border"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      }
                      ${sidebarCollapsed ? "justify-center" : ""}
                    `}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="relative flex-shrink-0">
                      <Icon
                        className={`w-4 h-4 ${isActive ? "text-primary" : ""}`}
                      />
                      {isNotif && unreadNum > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-destructive text-[8px] font-bold text-white flex items-center justify-center leading-none">
                          {unreadNum > 9 ? "9+" : unreadNum}
                        </span>
                      )}
                    </span>
                    <AnimatePresence>
                      {!sidebarCollapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="whitespace-nowrap overflow-hidden"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {isActive && !sidebarCollapsed && (
                      <motion.div
                        layoutId="active-indicator"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Profile + Logout */}
        <div className="border-t border-sidebar-border px-2 py-3 space-y-1 flex-shrink-0">
          <div
            className={`flex items-center gap-2.5 px-2.5 py-2 ${sidebarCollapsed ? "justify-center" : ""}`}
          >
            <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
              <User className="w-3.5 h-3.5 text-primary" />
            </div>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="min-w-0 flex-1 overflow-hidden"
                >
                  <p className="text-xs font-semibold text-sidebar-foreground truncate">
                    {profileName ?? "User"}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {userRole && (
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded capitalize font-semibold ${roleBadgeClass}`}
                      >
                        {String(userRole)}
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => {
              clear();
            }}
            title={sidebarCollapsed ? "Sign Out" : undefined}
            data-ocid="nav.signout.button"
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-destructive/10 transition-colors text-sm ${sidebarCollapsed ? "justify-center" : ""}`}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap"
                >
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Collapse Toggle (desktop only) */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border items-center justify-center text-muted-foreground hover:text-foreground transition-colors z-10"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-3 h-3" />
          ) : (
            <ChevronLeft className="w-3 h-3" />
          )}
        </button>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md flex-shrink-0">
          <div className="h-14 px-4 sm:px-6 flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page title */}
            <div className="flex items-center gap-2">
              {activeNavItem && (
                <>
                  <activeNavItem.icon className="w-4 h-4 text-primary" />
                  <h1 className="font-display font-semibold text-foreground text-base">
                    {activeNavItem.label}
                  </h1>
                </>
              )}
            </div>

            {/* Right side */}
            <div className="ml-auto flex items-center gap-3">
              {/* Notifications bell */}
              <button
                type="button"
                onClick={() => handleNavClick("notifications")}
                data-ocid="header.notifications.button"
                className="relative p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNum > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-[9px] font-bold text-white flex items-center justify-center leading-none">
                    {unreadNum > 9 ? "9+" : unreadNum}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <motion.div
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                  className="w-1.5 h-1.5 rounded-full bg-primary"
                />
                <span className="text-[11px] font-mono text-muted-foreground hidden sm:block">
                  Live
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
                <Activity className="w-3.5 h-3.5 text-primary" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {activeSection === "dashboard" && (
                  <DashboardSection profileName={profileName ?? undefined} />
                )}
                {activeSection === "solar" && <SolarSection />}
                {activeSection === "ev" && <EVSection />}
                {activeSection === "spare-parts" && <SparePartsSection />}
                {activeSection === "companies" && <CompaniesSection />}
                {activeSection === "products" && <ProductsSection />}
                {activeSection === "orders" && <OrdersSection />}
                {activeSection === "franchise" && <FranchiseSection />}
                {activeSection === "rentals" && <RentalsSection />}
                {activeSection === "tracking" && <TrackingSection />}
                {activeSection === "ai" && <AIAdvisorSection />}
                {activeSection === "payment" && <PaymentSection />}
                {activeSection === "workers" && <WorkersSection />}
                {activeSection === "jobs" && <JobsSection />}
                {activeSection === "hierarchy" && <HierarchySection />}
                {activeSection === "college-mou" && <CollegeMoUSection />}
                {activeSection === "workforce" && <WorkforceSection />}
                {activeSection === "support" && <SupportSection />}
                {activeSection === "notifications" && <NotificationsSection />}
                {activeSection === "admin" && <AdminSection />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <footer className="border-t border-border py-4 mt-auto">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-primary" />
                <span>Nanotic EV &amp; Solar Marketplace</span>
              </div>
              <span>
                &copy; {new Date().getFullYear()}. Built with{" "}
                <span className="text-primary">♥</span> using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline transition-colors"
                >
                  caffeine.ai
                </a>
              </span>
            </div>
          </footer>
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          className: "bg-card border-border text-foreground",
        }}
      />
    </div>
  );
}
