export interface Hospital {
  id: string;
  name: string;
  location: string;
  district: string;
  division: string;
  availableIcuBeds: number;
  totalIcuBeds: number;
  availableGeneralBeds: number;
  totalGeneralBeds: number;
  phone: string;
  address: string;
  isEmergency: boolean;
  occupancyHistory: number[];
}

export const divisions = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh"];

// Note: Hospital data has been migrated to MongoDB. 
// Use /api/hospitals to fetch live data.
export const hospitals: Hospital[] = []; 
