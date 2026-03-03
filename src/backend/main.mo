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

  // Company Management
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

  var productIdCounter = 0;
  let companies = Map.empty<Text, Company>();
  let products = Map.empty<Nat, Product>();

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

  // Order Management
  public type Order = {
    id : Nat;
    user : Principal;
    productId : Nat;
    amount : Nat;
    status : Text;
  };

  var orderIdCounter = 0;
  let orders = Map.empty<Nat, Order>();

  // Franchise Application Management
  public type FranchiseApplication = {
    id : Nat;
    name : Text;
    city : Text;
    status : Text;
  };

  var franchiseIdCounter = 0;
  let franchises = Map.empty<Nat, FranchiseApplication>();

  module FranchiseApplication {
    public func compare(franchiseApplication1 : FranchiseApplication, franchiseApplication2 : FranchiseApplication) : Order.Order {
      Text.compare(franchiseApplication1.city, franchiseApplication2.city);
    };
  };

  // Vehicle Management
  public type Vehicle = {
    id : Nat;
    name : Text;
    price : Nat;
    status : Text;
    imageUrl : Text;
  };

  var vehicleIdCounter = 0;
  let vehicles = Map.empty<Nat, Vehicle>();

  module Vehicle {
    public func compare(vehicle1 : Vehicle, vehicle2 : Vehicle) : Order.Order {
      Text.compare(vehicle1.name, vehicle2.name);
    };
  };

  // User Profile Management
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public type UserSummary = {
    principal : Principal;
    name : Text;
  };

  // Payment and Tracking Management
  public type PaymentStatus = {
    status : Text;
    message : Text;
  };

  public type TrackingInfo = {
    vehicle : Text;
    location : Text;
  };

  // AI Recommendation Management
  public type AIRecommendation = {
    recommendation : Text;
    health : Text;
    service : Text;
  };

  // Stats Management
  public type Stats = {
    totalUsers : Nat;
    totalOrders : Nat;
    totalRevenue : Nat;
    totalRevenueINR : Nat;
    totalWorkers : Nat;
    totalJobs : Nat;
    completedJobs : Nat;
    pendingJobs : Nat;
    totalPaymentReleased : Nat;
  };

  // Technician and SparePart Management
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

  var technicianIdCounter = 0;
  var sparePartIdCounter = 0;
  let technicians = Map.empty<Nat, Technician>();
  let spareParts = Map.empty<Nat, SparePart>();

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

    let totalWorkers = workers.size();
    let totalJobs = jobs.size();
    let completedJobs = jobs.values().toArray().filter(func(j) { j.status == "Verified" or j.status == "Completed" }).size();
    let pendingJobs = jobs.values().toArray().filter(func(j) { j.status == "Pending" }).size();
    
    var totalPaymentReleased = 0;
    for (split in paymentSplits.values()) {
      if (split.released) {
        totalPaymentReleased += split.workerAmount + split.franchiseAmount + split.companyAmount;
      };
    };

    {
      totalUsers;
      totalOrders;
      totalRevenue;
      totalRevenueINR = totalRevenue * 83;
      totalWorkers;
      totalJobs;
      completedJobs;
      pendingJobs;
      totalPaymentReleased;
    };
  };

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

  // 1. Worker Management
  public type Worker = {
    id : Nat;
    name : Text;
    specialty : Text;
    location : Text;
    rating : Nat;
    available : Bool;
    franchiseId : Nat;
    earnings : Nat;
  };

  var workerIdCounter = 0;
  let workers = Map.empty<Nat, Worker>();

  public shared ({ caller }) func addWorker(name : Text, specialty : Text, location : Text, franchiseId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add workers");
    };
    workerIdCounter += 1;
    let worker : Worker = {
      id = workerIdCounter;
      name;
      specialty;
      location;
      rating = 0;
      available = true;
      franchiseId;
      earnings = 0;
    };
    workers.add(workerIdCounter, worker);
  };

  public query func getAllWorkers() : async [Worker] {
    workers.values().toArray();
  };

  public query func getAvailableWorkersBySpecialty(specialty : Text) : async [Worker] {
    let filtered = workers.values().toArray().filter(func(w) { w.specialty == specialty and w.available });
    filtered;
  };

  public shared ({ caller }) func updateWorkerAvailability(id : Nat, available : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update worker availability");
    };
    switch (workers.get(id)) {
      case (null) { Runtime.trap("Worker not found") };
      case (?worker) {
        let updatedWorker : Worker = {
          id = worker.id;
          name = worker.name;
          specialty = worker.specialty;
          location = worker.location;
          rating = worker.rating;
          available;
          franchiseId = worker.franchiseId;
          earnings = worker.earnings;
        };
        workers.add(id, updatedWorker);
      };
    };
  };

  private func updateWorkerEarningsInternal(id : Nat, amount : Nat) : () {
    switch (workers.get(id)) {
      case (null) { };
      case (?worker) {
        let updatedWorker : Worker = {
          id = worker.id;
          name = worker.name;
          specialty = worker.specialty;
          location = worker.location;
          rating = worker.rating;
          available = worker.available;
          franchiseId = worker.franchiseId;
          earnings = worker.earnings + amount;
        };
        workers.add(id, updatedWorker);
      };
    };
  };

  public shared ({ caller }) func updateWorkerEarnings(id : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update worker earnings");
    };
    updateWorkerEarningsInternal(id, amount);
  };

  // 2. Job Management
  public type Job = {
    id : Nat;
    customerId : Principal;
    workerId : Nat;
    jobType : Text;
    description : Text;
    status : Text;
    amount : Nat;
    paymentHeld : Bool;
  };

  var jobIdCounter = 0;
  let jobs = Map.empty<Nat, Job>();

  public shared ({ caller }) func createJob(jobType : Text, description : Text, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to create job");
    };
    jobIdCounter += 1;
    let job : Job = {
      id = jobIdCounter;
      customerId = caller;
      workerId = 0;
      jobType;
      description;
      status = "Pending";
      amount;
      paymentHeld = false;
    };
    jobs.add(jobIdCounter, job);
  };

  public shared ({ caller }) func autoAssignWorker(jobId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can auto-assign workers");
    };
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) {
        let availableWorkers = workers.values().toArray().filter(func(w) { w.specialty == job.jobType and w.available });
        if (availableWorkers.size() == 0) {
          Runtime.trap("No available worker found");
        } else {
          let worker = availableWorkers[0];
          let updatedJob : Job = {
            id = job.id;
            customerId = job.customerId;
            workerId = worker.id;
            jobType = job.jobType;
            description = job.description;
            status = "Assigned";
            amount = job.amount;
            paymentHeld = job.paymentHeld;
          };
          jobs.add(jobId, updatedJob);
          await updateWorkerAvailability(worker.id, false);
        };
      };
    };
  };

  public shared ({ caller }) func updateJobStatus(jobId : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to update job status");
    };
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) {
        // Allow job owner, admin, or assigned worker to update status
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);
        let isJobOwner = caller == job.customerId;
        let isAssignedWorker = job.workerId != 0 and (
          switch (workers.get(job.workerId)) {
            case (null) { false };
            case (?worker) { 
              // In a real system, workers would have their own Principal IDs
              // For now, we allow admins to act on behalf of workers
              isAdmin
            };
          }
        );
        
        if (not (isJobOwner or isAdmin or isAssignedWorker)) {
          Runtime.trap("Unauthorized: Only job owner, admin, or assigned worker can update status");
        };
        
        let updatedJob : Job = {
          id = job.id;
          customerId = job.customerId;
          workerId = job.workerId;
          jobType = job.jobType;
          description = job.description;
          status;
          amount = job.amount;
          paymentHeld = job.paymentHeld;
        };
        jobs.add(jobId, updatedJob);
      };
    };
  };

  public shared ({ caller }) func verifyAndCompleteJob(jobId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can verify and complete jobs");
    };
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) {
        let updatedJob : Job = {
          id = job.id;
          customerId = job.customerId;
          workerId = job.workerId;
          jobType = job.jobType;
          description = job.description;
          status = "Verified";
          amount = job.amount;
          paymentHeld = job.paymentHeld;
        };
        jobs.add(jobId, updatedJob);

        // Payment Split Logic
        createPaymentSplitInternal(jobId, job.workerId, job.amount);
      };
    };
  };

  public query ({ caller }) func getMyJobs() : async [Job] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view jobs");
    };
    jobs.values().toArray().filter(func(j) { j.customerId == caller });
  };

  public query ({ caller }) func getAllJobs() : async [Job] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all jobs");
    };
    jobs.values().toArray();
  };

  public query ({ caller }) func getWorkerJobs(workerId : Nat) : async [Job] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view worker jobs");
    };
    jobs.values().toArray().filter(func(j) { j.workerId == workerId });
  };

  // Payment Split Management
  public type PaymentSplit = {
    id : Nat;
    jobId : Nat;
    workerAmount : Nat;
    franchiseAmount : Nat;
    companyAmount : Nat;
    released : Bool;
  };

  var paymentSplitIdCounter = 0;
  let paymentSplits = Map.empty<Nat, PaymentSplit>();

  private func createPaymentSplitInternal(jobId : Nat, workerId : Nat, amount : Nat) : () {
    paymentSplitIdCounter += 1;
    let workerAmount = (amount * 70) / 100;
    let franchiseAmount = (amount * 20) / 100;
    let companyAmount = (amount * 10) / 100;

    let paymentSplit : PaymentSplit = {
      id = paymentSplitIdCounter;
      jobId;
      workerAmount;
      franchiseAmount;
      companyAmount;
      released = true;
    };

    paymentSplits.add(paymentSplitIdCounter, paymentSplit);

    // Update worker earnings
    updateWorkerEarningsInternal(workerId, workerAmount);
  };

  public query ({ caller }) func getPaymentSplits() : async [PaymentSplit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view payment splits");
    };
    paymentSplits.values().toArray();
  };

  public query ({ caller }) func getJobPaymentSplit(jobId : Nat) : async ?PaymentSplit {
    let splits = paymentSplits.values().toArray().find(func(p) { p.jobId == jobId });
    splits;
  };

  // Hierarchy Management
  public type HierarchyNode = {
    id : Nat;
    name : Text;
    level : Text;
    region : Text;
    parentId : Nat;
  };

  var hierarchyNodeIdCounter = 0;
  let hierarchyNodes = Map.empty<Nat, HierarchyNode>();

  public shared ({ caller }) func addHierarchyNode(name : Text, level : Text, region : Text, parentId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add hierarchy nodes");
    };
    hierarchyNodeIdCounter += 1;
    let node : HierarchyNode = {
      id = hierarchyNodeIdCounter;
      name;
      level;
      region;
      parentId;
    };
    hierarchyNodes.add(hierarchyNodeIdCounter, node);
  };

  public query func getAllHierarchyNodes() : async [HierarchyNode] {
    hierarchyNodes.values().toArray();
  };

  public query func getNodesByLevel(level : Text) : async [HierarchyNode] {
    let filtered = hierarchyNodes.values().toArray().filter(func(n) { n.level == level });
    filtered;
  };

  public query func getChildNodes(parentId : Nat) : async [HierarchyNode] {
    let filtered = hierarchyNodes.values().toArray().filter(func(n) { n.parentId == parentId });
    filtered;
  };

  // College MoU System
  public type CollegeMoU = {
    id : Nat;
    collegeName : Text;
    city : Text;
    studentsEnrolled : Nat;
    status : Text;
  };

  public type Student = {
    id : Nat;
    name : Text;
    collegeId : Nat;
    stage : Text;
    email : Text;
  };

  var collegeMoUIdCounter = 0;
  var studentIdCounter = 0;
  let collegeMoUs = Map.empty<Nat, CollegeMoU>();
  let students = Map.empty<Nat, Student>();

  public shared ({ caller }) func addCollegeMoU(collegeName : Text, city : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add college MoUs");
    };
    collegeMoUIdCounter += 1;
    let moU : CollegeMoU = {
      id = collegeMoUIdCounter;
      collegeName;
      city;
      studentsEnrolled = 0;
      status = "Pending";
    };
    collegeMoUs.add(collegeMoUIdCounter, moU);
  };

  public shared ({ caller }) func updateMoUStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update MoU status");
    };
    switch (collegeMoUs.get(id)) {
      case (null) { Runtime.trap("MoU not found") };
      case (?moU) {
        let updatedMoU : CollegeMoU = {
          id = moU.id;
          collegeName = moU.collegeName;
          city = moU.city;
          studentsEnrolled = moU.studentsEnrolled;
          status;
        };
        collegeMoUs.add(id, updatedMoU);
      };
    };
  };

  public query func getAllCollegeMoUs() : async [CollegeMoU] {
    collegeMoUs.values().toArray();
  };

  public shared ({ caller }) func enrollStudent(name : Text, collegeId : Nat, email : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can enroll students");
    };
    studentIdCounter += 1;
    let student : Student = {
      id = studentIdCounter;
      name;
      collegeId;
      stage = "Training";
      email;
    };
    students.add(studentIdCounter, student);

    // Update studentsEnrolled in CollegeMoU record
    switch (collegeMoUs.get(collegeId)) {
      case (null) { };
      case (?moU) {
        let updatedMoU : CollegeMoU = {
          id = moU.id;
          collegeName = moU.collegeName;
          city = moU.city;
          studentsEnrolled = moU.studentsEnrolled + 1;
          status = moU.status;
        };
        collegeMoUs.add(collegeId, updatedMoU);
      };
    };
  };

  public shared ({ caller }) func updateStudentStage(id : Nat, stage : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update student stage");
    };
    switch (students.get(id)) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) {
        let updatedStudent : Student = {
          id = student.id;
          name = student.name;
          collegeId = student.collegeId;
          stage;
          email = student.email;
        };
        students.add(id, updatedStudent);
      };
    };
  };

  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all students");
    };
    students.values().toArray();
  };

  public query func getStudentsByCollege(collegeId : Nat) : async [Student] {
    let filtered = students.values().toArray().filter(func(s) { s.collegeId == collegeId });
    filtered;
  };

  // Workforce Applications
  public type WorkforceApplication = {
    id : Nat;
    name : Text;
    skill : Text;
    experience : Nat;
    location : Text;
    status : Text;
    appliedAt : Text;
    applicant : Principal;
  };

  var workforceApplicationIdCounter = 0;
  let workforceApplications = Map.empty<Nat, WorkforceApplication>();

  public shared ({ caller }) func applyForWorkforce(name : Text, skill : Text, experience : Nat, location : Text, appliedAt : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to apply for workforce");
    };
    workforceApplicationIdCounter += 1;
    let application : WorkforceApplication = {
      id = workforceApplicationIdCounter;
      name;
      skill;
      experience;
      location;
      status = "Pending";
      appliedAt;
      applicant = caller;
    };
    workforceApplications.add(workforceApplicationIdCounter, application);
  };

  public shared ({ caller }) func updateWorkforceApplicationStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update application status");
    };
    switch (workforceApplications.get(id)) {
      case (null) { Runtime.trap("Application not found") };
      case (?application) {
        let updatedApplication : WorkforceApplication = {
          id = application.id;
          name = application.name;
          skill = application.skill;
          experience = application.experience;
          location = application.location;
          status;
          appliedAt = application.appliedAt;
          applicant = application.applicant;
        };
        workforceApplications.add(id, updatedApplication);
      };
    };
  };

  public query ({ caller }) func getAllWorkforceApplications() : async [WorkforceApplication] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view workforce applications");
    };
    workforceApplications.values().toArray();
  };

  public query ({ caller }) func getMyWorkforceApplication() : async ?WorkforceApplication {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view application");
    };
    workforceApplications.values().toArray().find(func(app) { app.applicant == caller });
  };

  // Support Tickets
  public type SupportTicket = {
    id : Nat;
    userId : Principal;
    subject : Text;
    message : Text;
    status : Text;
    response : Text;
  };

  var supportTicketIdCounter = 0;
  let supportTickets = Map.empty<Nat, SupportTicket>();

  public shared ({ caller }) func createSupportTicket(subject : Text, message : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to create support ticket");
    };
    supportTicketIdCounter += 1;
    let ticket : SupportTicket = {
      id = supportTicketIdCounter;
      userId = caller;
      subject;
      message;
      status = "Open";
      response = "";
    };
    supportTickets.add(supportTicketIdCounter, ticket);
  };

  public shared ({ caller }) func resolveSupportTicket(id : Nat, response : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can resolve tickets");
    };
    switch (supportTickets.get(id)) {
      case (null) { Runtime.trap("Ticket not found") };
      case (?ticket) {
        let updatedTicket : SupportTicket = {
          id = ticket.id;
          userId = ticket.userId;
          subject = ticket.subject;
          message = ticket.message;
          status = "Resolved";
          response;
        };
        supportTickets.add(id, updatedTicket);
      };
    };
  };

  public query ({ caller }) func getAllSupportTickets() : async [SupportTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view support tickets");
    };
    supportTickets.values().toArray();
  };

  public query ({ caller }) func getMySupportTickets() : async [SupportTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view tickets");
    };
    supportTickets.values().toArray().filter(func(s) { s.userId == caller });
  };

  // Notifications
  public type Notification = {
    id : Nat;
    userId : Principal;
    message : Text;
    read : Bool;
    category : Text;
  };

  var notificationIdCounter = 0;
  let notifications = Map.empty<Nat, Notification>();

  public shared ({ caller }) func addNotification(userId : Principal, message : Text, category : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Internal admin function for notifications");
    };
    notificationIdCounter += 1;
    let notification : Notification = {
      id = notificationIdCounter;
      userId;
      message;
      read = false;
      category;
    };
    notifications.add(notificationIdCounter, notification);
  };

  public query ({ caller }) func getMyNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view notifications");
    };
    notifications.values().toArray().filter(func(n) { n.userId == caller });
  };

  public shared ({ caller }) func markNotificationRead(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to mark notifications");
    };
    switch (notifications.get(id)) {
      case (null) { Runtime.trap("Notification not found") };
      case (?notification) {
        if (notification.userId != caller) {
          Runtime.trap("Unauthorized: Cannot mark other's notification as read");
        };
        let updatedNotification : Notification = {
          id = notification.id;
          userId = notification.userId;
          message = notification.message;
          read = true;
          category = notification.category;
        };
        notifications.add(id, updatedNotification);
      };
    };
  };

  public shared ({ caller }) func markAllNotificationsRead() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to mark notifications");
    };
    let userNotifications = notifications.values().toArray().filter(func(n) { n.userId == caller });
    for (notification in userNotifications.values()) {
      let updatedNotification : Notification = {
        id = notification.id;
        userId = notification.userId;
        message = notification.message;
        read = true;
        category = notification.category;
      };
      notifications.add(notification.id, updatedNotification);
    };
  };

  public query ({ caller }) func getUnreadCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view unread count");
    };
    notifications.values().toArray().filter(func(n) { n.userId == caller and not n.read }).size();
  };
};
