import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["image", "pdf", "docx", "csv", "xlsx", "pptx", "txt"],

      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

export default attachmentSchema;
