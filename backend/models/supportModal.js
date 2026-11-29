import mongoose from "mongoose";

const supportSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "close"],
      default: "open",
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: false,
    },
    raisedBy: {
      role: {
        type: String,
        enum: ["company", "super_admin", "manager"],
        required: true,
      },
      modelName: {
        type: String,
        required: true,
        enum: ["Admin", "Admin", "Manager"],
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "raisedBy.modelName",
      },
    },

    replies: [
      {
        message: {
          type: String,
          required: true,
        },
        sender: {
          role: {
            type: String,
            enum: ["manager", "company", "super_admin"],
            required: true,
          },
          modelName: {
            type: String,
            required: true,
            enum: ["Manager", "Admin", "Admin"],
          },
          id: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "replies.sender.modelName",
          },
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

const Support = mongoose.model("Support", supportSchema);
export default Support;
