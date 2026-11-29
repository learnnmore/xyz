import mongoose from "mongoose";


    

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,

  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'assignedByModel',
  },
  assignedByModel: {
    type: String,
    required: true,
    enum: ['Manager', 'Onboarding'], // dynamic reference
  },

  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Onboarding',
    required: true,
  },
  

  assignedDate: {
    type: Date,
    default: Date.now,
  },
  dueDate: Date,

  status: {
    type: String,
    enum: ['assigned', 'in_progress', 'completed'],
    default: 'assigned',
  },

    responses: [
    {
      text: String,
      attachments: [
        {
          filename: String,
          path: String,
        },
      ],
      submittedAt: Date,
    },
  ],

}, { timestamps: true });

const Task = mongoose.model("Task", taskSchema);
export default Task;
