import HMS from "@100mslive/server-sdk";
import dotenv from "dotenv";

dotenv.config();

const hms = new HMS.SDK(process.env.HMS_APP_ACCESS, process.env.HMS_APP_SECRET);

export default hms;
