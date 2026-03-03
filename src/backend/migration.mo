import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  // Old backend types (partial example)
  type OldCompany = {
    name : Text;
    category : Text;
  };

  type OldProduct = {
    id : Nat;
    name : Text;
    price : Nat;
    companyName : Text;
  };

  type OldOrder = {
    id : Nat;
    user : Principal;
    productId : Nat;
    amount : Nat;
    status : Text;
  };

  type OldFranchiseApplication = {
    id : Nat;
    name : Text;
    city : Text;
    status : Text;
  };

  type OldVehicle = {
    id : Nat;
    name : Text;
    price : Nat;
    status : Text;
    imageUrl : Text;
  };

  type OldUserProfile = {
    name : Text;
  };

  type OldOrderId = Nat;

  type OldBackend = {
    companies : Map.Map<Text, OldCompany>;
    products : Map.Map<Nat, OldProduct>;
    orders : Map.Map<Nat, OldOrder>;
    franchises : Map.Map<Nat, OldFranchiseApplication>;
    vehicles : Map.Map<Nat, OldVehicle>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    // Other old types omitted for brevity
  };

  // New backend helpers (partial example)
  type NewCompany = {
    name : Text;
    category : Text;
  };

  type NewProduct = {
    id : Nat;
    name : Text;
    price : Nat;
    companyName : Text;
  };

  type NewOrder = {
    id : Nat;
    user : Principal;
    productId : Nat;
    amount : Nat;
    status : Text;
  };

  type NewFranchiseApplication = {
    id : Nat;
    name : Text;
    city : Text;
    status : Text;
  };

  type NewVehicle = {
    id : Nat;
    name : Text;
    price : Nat;
    status : Text;
    imageUrl : Text;
  };

  type NewUserProfile = {
    name : Text;
  };

  type NewOrderId = Nat;

  type NewBackend = {
    companies : Map.Map<Text, NewCompany>;
    products : Map.Map<Nat, NewProduct>;
    orders : Map.Map<Nat, NewOrder>;
    franchises : Map.Map<Nat, NewFranchiseApplication>;
    vehicles : Map.Map<Nat, NewVehicle>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    // Other new types omitted for brevity
  };

  public func run(old : OldBackend) : NewBackend {
    let newCompanies = old.companies.map<Text, OldCompany, NewCompany>(
      func(_key, oldCompany) {
        oldCompany;
      }
    );

    let newProducts = old.products.map<Nat, OldProduct, NewProduct>(
      func(_key, oldProduct) {
        oldProduct;
      }
    );

    let newOrders = old.orders.map<Nat, OldOrder, NewOrder>(
      func(_key, oldOrder) {
        oldOrder;
      }
    );

    let newFranchises = old.franchises.map<Nat, OldFranchiseApplication, NewFranchiseApplication>(
      func(_key, oldFranchise) {
        oldFranchise;
      }
    );

    let newVehicles = old.vehicles.map<Nat, OldVehicle, NewVehicle>(
      func(_key, vehicle) {
        vehicle;
      }
    );

    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_key, oldUserProfile) {
        oldUserProfile;
      }
    );

    { old with companies = newCompanies; products = newProducts; orders = newOrders; franchises = newFranchises; vehicles = newVehicles; userProfiles = newUserProfiles };
  };
};
