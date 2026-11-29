import express from 'express';
import {
  createTask,
  getAllTasks,

  getTasks,

submitTask,
  updateTask,
//   deleteTask,
} from '../controllers/task.js';
import { upload, uploadDocuments } from "../utils/multerConfig.js";


const taskRouter = express.Router();
taskRouter.post('/create-task', createTask);
taskRouter.get("/assigned-tasks/:managerId", getAllTasks);
taskRouter.get("/employee-tasks/:employeeId", getTasks);
taskRouter.patch('/update-status/:taskId',updateTask);
taskRouter.post('/submit/:taskId', upload.array("attachments"), submitTask);



export default taskRouter;