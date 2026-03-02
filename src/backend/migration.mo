import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type UserProfile = {
    name : Text;
  };

  type Company = {
    name : Text;
    category : Text;
  };

  type Product = {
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
  };

  type OldVehicle = {
    id : Nat;
    name : Text;
    price : Nat;
    status : Text;
  };

  type Technician = {
    id : Nat;
    name : Text;
    specialty : Text;
    location : Text;
    experience : Nat;
    available : Bool;
  };

  type SparePart = {
    id : Nat;
    name : Text;
    price : Nat;
    category : Text;
    brand : Text;
    stock : Nat;
  };

  type OldActor = {
    userProfiles : Map.Map<Principal, UserProfile>;
    companies : Map.Map<Text, Company>;
    products : Map.Map<Nat, Product>;
    orders : Map.Map<Nat, OldOrder>;
    franchises : Map.Map<Nat, OldFranchiseApplication>;
    vehicles : Map.Map<Nat, OldVehicle>;
    productIdCounter : Nat;
    orderIdCounter : Nat;
    franchiseIdCounter : Nat;
    vehicleIdCounter : Nat;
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

  type NewActor = {
    userProfiles : Map.Map<Principal, UserProfile>;
    companies : Map.Map<Text, Company>;
    products : Map.Map<Nat, Product>;
    orders : Map.Map<Nat, NewOrder>;
    franchises : Map.Map<Nat, NewFranchiseApplication>;
    vehicles : Map.Map<Nat, NewVehicle>;
    productIdCounter : Nat;
    orderIdCounter : Nat;
    franchiseIdCounter : Nat;
    vehicleIdCounter : Nat;
    technicians : Map.Map<Nat, Technician>;
    technicianIdCounter : Nat;
    spareParts : Map.Map<Nat, SparePart>;
    sparePartIdCounter : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let newFranchises = old.franchises.map<Nat, OldFranchiseApplication, NewFranchiseApplication>(
      func(_id, oldFranchiseApplication) {
        {
          oldFranchiseApplication with
          status = "Pending";
        };
      }
    );

    let newVehicles = old.vehicles.map<Nat, OldVehicle, NewVehicle>(
      func(_id, oldVehicle) {
        {
          oldVehicle with
          imageUrl = "";
        };
      }
    );

    {
      old with
      franchises = newFranchises;
      vehicles = newVehicles;
      technicians = Map.empty<Nat, Technician>();
      spareParts = Map.empty<Nat, SparePart>();
      technicianIdCounter = 0;
      sparePartIdCounter = 0;
    };
  };
};
