export type DriverStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface Driver {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  licenseNumber: string | null;
  licenseExpiry: string | null;
  dateOfBirth: string | null;
  address: string | null;
  status: DriverStatus;
  emergencyContact: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DriversQuery {
  search?: string;
  status?: DriverStatus;
}
