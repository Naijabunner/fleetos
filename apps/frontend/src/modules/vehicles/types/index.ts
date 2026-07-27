export type VehicleStatus = "ACTIVE" | "INACTIVE";
export type VehicleOwnershipType = "COMPANY_OWNED" | "DRIVER_OWNED" | "LEASED";

export interface Vehicle {
  id: string;
  plateNumber: string;
  make: string;
  model: string;
  year: number;
  color: string;
  vin: string;
  ownershipType: VehicleOwnershipType;
  currentOdometer: number | null;
  status: VehicleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface VehiclesQuery {
  search?: string;
  status?: VehicleStatus;
  ownershipType?: VehicleOwnershipType;
}
