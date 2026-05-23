import mongoose, { Schema, Document } from "mongoose";

export interface IFeedback extends Document {
  hospitalId: string;
  hospitalName: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>({
  hospitalId: { type: String, required: true },
  hospitalName: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Feedback || mongoose.model<IFeedback>("Feedback", FeedbackSchema);
