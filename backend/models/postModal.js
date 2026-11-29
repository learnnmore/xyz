import mongoose from "mongoose";
const { Schema } = mongoose;

const PostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    manualSummary: { type: String },
    summary: { type: String }, // For late viewers

    createdBy: {
      role: {
        type: String,
        enum: ["Admin", "Manager", "Onboarding"],
        required: true,
      },
      userId: {
        type: Schema.Types.ObjectId,
        required: true,
        refPath: "createdBy.role",
      },
      name: { type: String, required: true },
    },

    companyId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Admin",
    },

    category: { type: String, required: true },
    isTemporary: { type: Boolean, default: false },
    visibleFrom: { type: Date, default: Date.now },
    visibleTill: {
      type: Date,
      required: function () {
        return this.isTemporary === true;
      },
    },

    isPoll: { type: Boolean, default: false },
    pollOptions: [
      {
        optionText: { type: String, required: true },
        voteCount: { type: Number, default: 0 },
      },
    ],

    // Poll responses with user details
    pollResponses: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          refPath: "pollResponses.role",
        },
        role: {
          type: String,
          enum: ["Admin", "Manager", "Onboarding"],
          required: true,
        },
        option: { type: String, required: true },
        justification: { type: String, required: true },
        votedAt: { type: Date, default: Date.now },
      },
    ],

    isConfidential: { type: Boolean, default: false },
    allowedViewers: [
      {
        type: Schema.Types.ObjectId,
        ref: "Manager", // Default to Manager, will be populated based on context
      },
    ],

    isPinned: { type: Boolean, default: false },
    pinScope: {
      type: String,
      enum: ["organization", "custom"],
      default: "organization",
    },
    pinTargetRole: {
      type: String,
      enum: ["Manager", "Onboarding"],
      required: function () {
        return this.pinScope === "custom";
      },
    },
    pinTargetIds: [
      {
        type: Schema.Types.ObjectId,
        required: function () {
          return this.pinScope === "custom";
        },
        ref: "Manager", // Default to Manager, will be populated based on context
      },
    ],
    pinTargetNames: [String], // Names of pinned target users

    // Acknowledgement system
    mandatoryInteraction: { type: Boolean, default: false },
    acknowledgers: [
      {
        type: Schema.Types.ObjectId,
        ref: "Manager", // Default to Manager, will be populated based on context
      },
    ],
    acknowledgedBy: [
      {
        type: Schema.Types.ObjectId,
        ref: "Manager", // Default to Manager, will be populated based on context
      },
    ],

    // Attachments
    attachments: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String }, // file type
        size: { type: Number }, // file size in bytes
        public_id: { type: String }, // cloudinary public id for deletion
      },
    ],

    // Mentions
    mentions: [
      {
        type: Schema.Types.ObjectId,
        ref: "Manager", // Default to Manager, will be populated based on context
      },
    ],

    // Comments
    comments: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "Manager", // Default to Manager, will be populated based on context
        },
        role: {
          type: String,
          enum: ["Admin", "Manager", "Onboarding"],
          required: true,
        },
        text: { type: String, required: true },
        isAnonymous: { type: Boolean, default: false },
        visibleToHROnly: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    // Likes
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "Manager", // Default to Manager, will be populated based on context
      },
    ],
  },
  { timestamps: true }
);

const roleBasedCategories = {
  Admin: ["Policy Update", "Holiday Notice", "Company Announcement"],
  Manager: ["Team Update", "Hiring", "Shoutout"],
  Onboarding: [
    "Suggestion",
    "Help Request",
    "Feedback",
    "Achievement",
    "Completed Task",
  ],
};

PostSchema.pre("validate", function (next) {
  const role = this.createdBy.role;
  const category = this.category;

  if (!roleBasedCategories[role]?.includes(category)) {
    return next(
      new Error(
        `Invalid category '${category}' for role '${role}'. Allowed: ${roleBasedCategories[
          role
        ].join(", ")}`
      )
    );
  }
  next();
});

// Index for better query performance
PostSchema.index({ companyId: 1, createdAt: -1 });
PostSchema.index({ "createdBy.userId": 1, createdAt: -1 });
PostSchema.index({ isPinned: 1, createdAt: -1 });
PostSchema.index({ visibleFrom: 1, visibleTill: 1 });

const Post = mongoose.model("Post", PostSchema);
export default Post;
