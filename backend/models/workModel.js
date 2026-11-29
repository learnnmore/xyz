import mongoose from "mongoose";
const { Schema, model } = mongoose;

const commentSchema = new Schema({
  text: { type: String, required: true },

  byManager: {
    type: Schema.Types.ObjectId,
    ref: "Manager",
  },

  byOnboarding: {
    type: Schema.Types.ObjectId,
    ref: "Onboarding",
  },

  attachments: [
    {
      type: Schema.Types.ObjectId,
      ref: "Attachment",
    },
  ],

  replies: [
    {
      text: { type: String, required: true },
      byManager: {
        type: Schema.Types.ObjectId,
        ref: "Manager",
      },
      byOnboarding: {
        type: Schema.Types.ObjectId,
        ref: "Onboarding",
      },
      attachments: [
        {
          type: Schema.Types.ObjectId,
          ref: "Attachment",
        },
      ],
      createdAt: { type: Date, default: Date.now },
    }
  ],

  createdAt: { type: Date, default: Date.now },
});

const labelEnum = [
  "Feature",
  "Bug",
  "Improvement",
  "Epic",
  "Story",
  "Research",
  "Tech Task",
];

const workSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String },

  project: {
    type: Schema.Types.ObjectId,
    ref: "Project",
    required: true,
  },

  assignedTo: [
    {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "assignedToModel",
    },
  ],

  assignedToModel: [
    {
      type: String,
      required: true,
      enum: ["Manager", "Onboarding"],
    },
  ],

  status: {
    type: String,
    enum: ["To Do", "In Progress", "Done"],
    default: "Not Started",
  },

  priority: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    default: "Medium",
  },

  dueDate: { type: String },

  // Sprint assignment
  sprintId: {
    type: Schema.Types.ObjectId,
    ref: "Sprint",
    index: true,
  },

  //  Ref-based documents
  documents: [
    {
      type: Schema.Types.ObjectId,
      ref: "Attachment",
    },
  ],

  subWorks: [
    {
      type: Schema.Types.ObjectId,
      ref: "Work",
    },
  ],

  labels: [
    {
      type: String,
      enum: labelEnum,
    },
  ],

  comments: [commentSchema],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

workSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const Work = model("Work", workSchema);
export default Work;
