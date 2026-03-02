import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Migration "migration";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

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
    status : Text;
  };

  public type Vehicle = {
    id : Nat;
    name : Text;
    price : Nat;
    status : Text;
    imageUrl : Text;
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

  public type UserSummary = {
    principal : Principal;
    name : Text;
  };

  public type Technician = {
    id : Nat;
    name : Text;
    specialty : Text;
    location : Text;
    experience : Nat;
    available : Bool;
  };

  public type SparePart = {
    id : Nat;
    name : Text;
    price : Nat;
    category : Text;
    brand : Text;
    stock : Nat;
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

  let userProfiles = Map.empty<Principal, UserProfile>();
  let companies = Map.empty<Text, Company>();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();
  let franchises = Map.empty<Nat, FranchiseApplication>();
  let vehicles = Map.empty<Nat, Vehicle>();
  let technicians = Map.empty<Nat, Technician>();
  let spareParts = Map.empty<Nat, SparePart>();

  var productIdCounter = 0;
  var orderIdCounter = 0;
  var franchiseIdCounter = 0;
  var vehicleIdCounter = 0;
  var technicianIdCounter = 0;
  var sparePartIdCounter = 0;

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

  public shared ({ caller }) func addCompany(name : Text, category : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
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

  public shared ({ caller }) func addProduct(name : Text, price : Nat, companyName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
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

  public shared ({ caller }) func placeOrder(productId : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view orders");
    };
    orders.values().toArray().filter(func(order) { order.user == caller });
  };

  public shared ({ caller }) func applyFranchise(name : Text, city : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to apply for franchise");
    };
    franchiseIdCounter += 1;
    let franchise : FranchiseApplication = {
      id = franchiseIdCounter;
      name;
      city;
      status = "Pending";
    };
    franchises.add(franchiseIdCounter, franchise);
  };

  public query func getAllFranchises() : async [FranchiseApplication] {
    franchises.values().toArray().sort();
  };

  public shared ({ caller }) func addVehicle(name : Text, price : Nat, imageUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add vehicles");
    };
    vehicleIdCounter += 1;
    let vehicle : Vehicle = {
      id = vehicleIdCounter;
      name;
      price;
      status = "Available";
      imageUrl;
    };
    vehicles.add(vehicleIdCounter, vehicle);
  };

  public shared ({ caller }) func bookVehicle(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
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
          imageUrl = vehicle.imageUrl;
        };
        vehicles.add(id, updatedVehicle);
      };
    };
  };

  public query func getAllVehicles() : async [Vehicle] {
    vehicles.values().toArray().sort();
  };

  public query func verifyPayment(_paymentId : Text) : async PaymentStatus {
    { status = "Success"; message = "Payment verified successfully" };
  };

  public query func getTrackingInfo() : async TrackingInfo {
    {
      vehicle = "EV-101";
      location = "Sector 12, Delhi - Live Simulated";
    };
  };

  public query func getAIRecommendation() : async AIRecommendation {
    {
      recommendation = "Best battery for your vehicle";
      health = "Battery health 92%";
      service = "Service due in 12 days";
    };
  };

  public query ({ caller }) func getStats() : async Stats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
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

  // New Features per request
  public shared ({ caller }) func updateFranchiseStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update franchise status");
    };
    switch (franchises.get(id)) {
      case (null) { Runtime.trap("Franchise not found") };
      case (?franchise) {
        let updatedFranchise : FranchiseApplication = {
          id = franchise.id;
          name = franchise.name;
          city = franchise.city;
          status;
        };
        franchises.add(id, updatedFranchise);
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  public shared ({ caller }) func updateOrderStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder : Order = {
          id = order.id;
          user = order.user;
          productId = order.productId;
          amount = order.amount;
          status;
        };
        orders.add(id, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getAllUsers() : async [UserSummary] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    let allUsers = userProfiles.toArray();
    let userSummaries = allUsers.map(
      func((principal, profile)) {
        { principal; name = profile.name };
      }
    );
    userSummaries;
  };

  // Technician and SparePart Features
  public shared ({ caller }) func addTechnician(name : Text, specialty : Text, location : Text, experience : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add technicians");
    };
    technicianIdCounter += 1;
    let technician : Technician = {
      id = technicianIdCounter;
      name;
      specialty;
      location;
      experience;
      available = true;
    };
    technicians.add(technicianIdCounter, technician);
  };

  public query func getAllTechnicians() : async [Technician] {
    technicians.values().toArray();
  };

  public query func getTechniciansBySpecialty(specialty : Text) : async [Technician] {
    let filtered = technicians.values().toArray().filter(func(t) { t.specialty == specialty });
    filtered;
  };

  public shared ({ caller }) func bookTechnician(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to book technician");
    };
    switch (technicians.get(id)) {
      case (null) { Runtime.trap("Technician not found") };
      case (?tech) {
        if (not tech.available) {
          Runtime.trap("Technician already booked");
        };
        let updatedTechnician : Technician = {
          id = tech.id;
          name = tech.name;
          specialty = tech.specialty;
          location = tech.location;
          experience = tech.experience;
          available = false;
        };
        technicians.add(id, updatedTechnician);
      };
    };
  };

  public shared ({ caller }) func addSparePart(name : Text, price : Nat, category : Text, brand : Text, stock : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add spare parts");
    };
    sparePartIdCounter += 1;
    let sparePart : SparePart = {
      id = sparePartIdCounter;
      name;
      price;
      category;
      brand;
      stock;
    };
    spareParts.add(sparePartIdCounter, sparePart);
  };

  public query func getAllSpareParts() : async [SparePart] {
    spareParts.values().toArray();
  };

  public query func getSparePartsByCategory(category : Text) : async [SparePart] {
    let filtered = spareParts.values().toArray().filter(func(sp) { sp.category == category });
    filtered;
  };
};
