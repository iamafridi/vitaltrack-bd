import mongoose, { Schema, Document } from "mongoose";

export interface IDoctor {
  name: string;
  department: string;
  education: string;
  bio: string;
  rating: number;
  chambers: {
    name: string;
    contact: string;
  }[];
}

export interface IHospital extends Document {
  id: string; // Internal custom ID (dmc, square, etc.)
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
  imageUrl?: string;
  googleMapsUrl?: string;
  description?: string;
  isEmergency: boolean;
  occupancyHistory: number[];
  doctors: IDoctor[];
  lastUpdated: Date;
}

const ChamberSchema = new Schema({
  name: { type: String, required: true },
  contact: { type: String, required: true },
});

const DoctorSchema = new Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  education: { type: String, required: true },
  bio: { type: String, required: true },
  rating: { type: Number, default: 0 },
  chambers: [ChamberSchema],
});

const HospitalSchema = new Schema<IHospital>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  location: { type: String, required: true },
  district: { type: String, required: true },
  division: { type: String, required: true },
  availableIcuBeds: { type: Number, required: true },
  totalIcuBeds: { type: Number, required: true },
  availableGeneralBeds: { type: Number, required: true },
  totalGeneralBeds: { type: Number, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  imageUrl: { type: String },
  googleMapsUrl: String,
  description: String,
  isEmergency: { type: Boolean, default: false },
  occupancyHistory: { type: [Number], default: [] },
  doctors: [DoctorSchema],
  lastUpdated: { type: Date, default: Date.now },
});

// Use existing model if it exists (for Next.js HMR)
export default mongoose.models.Hospital || mongoose.model<IHospital>("Hospital", HospitalSchema);
