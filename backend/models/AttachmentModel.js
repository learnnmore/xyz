import mongoose from "mongoose";

const { Schema } = mongoose;

const attachmentSchema = new Schema({
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  fileUrl: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  uploadedById: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  uploadedByModel: {
    type: String,
    required: true,
    enum: ["Admin", "Manager", "Onboarding"],
  },
  description: { type: String },
  category: {
    type: String,
    enum: [
      "Report",
      "Invoice",
      "Proposal",
      "Image",
      "Spreadsheet",
      "Presentation",
      "Other",
    ],
    default: "Other",
  },
});

const Attachment = mongoose.model("Attachment", attachmentSchema);

export default Attachment;
