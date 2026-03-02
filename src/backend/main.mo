import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  public type Company = {
    name : Text;
    category : Text;
  };

  public type Product = {
    id : Nat;
    name : Text;
    price : Nat;
    companyName : Text;
  };

  public type Order = {
    id : Nat;
    user : Principal;
    productId : Nat;
    amount : Nat;
    status : Text;
  };

  public type FranchiseApplication = {
    id : Nat;
    name : Text;
    city : Text;
  };

  public type Vehicle = {
    id : Nat;
    name : Text;
    price : Nat;
    status : Text;
  };

  public type PaymentStatus = {
    status : Text;
    message : Text;
  };

  public type TrackingInfo = {
    vehicle : Text;
    location : Text;
  };

  public type AIRecommendation = {
    recommendation : Text;
    health : Text;
    service : Text;
  };

  public type Stats = {
    totalUsers : Nat;
    totalOrders : Nat;
    totalRevenue : Nat;
  };

  module Company {
    public func compare(company1 : Company, company2 : Company) : Order.Order {
      Text.compare(company1.name, company2.name);
    };
  };

  module Product {
    public func compareByPrice(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.price, product2.price);
    };
  };

  module FranchiseApplication {
    public func compare(franchiseApplication1 : FranchiseApplication, franchiseApplication2 : FranchiseApplication) : Order.Order {
      Text.compare(franchiseApplication1.city, franchiseApplication2.city);
    };
  };

  module Vehicle {
    public func compare(vehicle1 : Vehicle, vehicle2 : Vehicle) : Order.Order {
      Text.compare(vehicle1.name, vehicle2.name);
    };
  };

  // Persistent Maps for storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let companies = Map.empty<Text, Company>();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();
  let franchises = Map.empty<Nat, FranchiseApplication>();
  let vehicles = Map.empty<Nat, Vehicle>();

  // Counters for IDs
  var productIdCounter = 0;
  var orderIdCounter = 0;
  var franchiseIdCounter = 0;
  var vehicleIdCounter = 0;

  // User Profile Functions

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Companies Module

  public shared ({ caller }) func addCompany(name : Text, category : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add companies");
    };
    let company : Company = {
      name;
      category;
    };
    companies.add(name, company);
  };

  public query func getAllCompanies() : async [Company] {
    companies.values().toArray().sort();
  };

  // Products Module

  public shared ({ caller }) func addProduct(name : Text, price : Nat, companyName : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to add product");
    };
    productIdCounter += 1;
    let product : Product = {
      id = productIdCounter;
      name;
      price;
      companyName;
    };
    products.add(productIdCounter, product);
  };

  public query func getAllProducts() : async [Product] {
    products.values().toArray().sort(Product.compareByPrice);
  };

  // Orders Module

  public shared ({ caller }) func placeOrder(productId : Nat, amount : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to place order");
    };
    orderIdCounter += 1;
    let order : Order = {
      id = orderIdCounter;
      user = caller;
      productId;
      amount;
      status = "Paid";
    };
    orders.add(orderIdCounter, order);
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view orders");
    };
    orders.values().toArray().filter(func(order) { order.user == caller });
  };

  // Franchise Module

  public shared ({ caller }) func applyFranchise(name : Text, city : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to apply for franchise");
    };
    franchiseIdCounter += 1;
    let franchise : FranchiseApplication = {
      id = franchiseIdCounter;
      name;
      city;
    };
    franchises.add(franchiseIdCounter, franchise);
  };

  public query func getAllFranchises() : async [FranchiseApplication] {
    franchises.values().toArray().sort();
  };

  // Rentals/Vehicles Module

  public shared ({ caller }) func addVehicle(name : Text, price : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to add vehicle");
    };
    vehicleIdCounter += 1;
    let vehicle : Vehicle = {
      id = vehicleIdCounter;
      name;
      price;
      status = "Available";
    };
    vehicles.add(vehicleIdCounter, vehicle);
  };

  public shared ({ caller }) func bookVehicle(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to book vehicle");
    };
    switch (vehicles.get(id)) {
      case (null) { Runtime.trap("Vehicle not found") };
      case (?vehicle) {
        if (vehicle.status == "Booked") {
          Runtime.trap("Vehicle already booked");
        };
        let updatedVehicle : Vehicle = {
          id = vehicle.id;
          name = vehicle.name;
          price = vehicle.price;
          status = "Booked";
        };
        vehicles.add(id, updatedVehicle);
      };
    };
  };

  public query func getAllVehicles() : async [Vehicle] {
    vehicles.values().toArray().sort();
  };

  // Payment Module

  public query func verifyPayment(_paymentId : Text) : async PaymentStatus {
    { status = "Success"; message = "Payment verified successfully" };
  };

  // Tracking Module

  public query func getTrackingInfo() : async TrackingInfo {
    {
      vehicle = "EV-101";
      location = "Sector 12, Delhi - Live Simulated";
    };
  };

  // AI Recommendations Module

  public query func getAIRecommendation() : async AIRecommendation {
    {
      recommendation = "Best battery for your vehicle";
      health = "Battery health 92%";
      service = "Service due in 12 days";
    };
  };

  // Stats Module (Admin Only)

  public query ({ caller }) func getStats() : async Stats {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view stats");
    };

    let totalUsers = userProfiles.size();
    let totalOrders = orders.size();

    var totalRevenue = 0;
    for (order in orders.values()) {
      totalRevenue += order.amount;
    };

    {
      totalUsers;
      totalOrders;
      totalRevenue;
    };
  };
};
