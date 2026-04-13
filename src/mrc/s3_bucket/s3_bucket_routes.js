/**
 * This file defines and initializes routes for AWS S3 file operations.
 * - `initializeRoutes`: Configures the S3 client and sets up Express routes for:
      Routes:upload_files,upload_file,delete_all_files,delete_file
 */



import { deleteAllFiles, deleteFile, uploadFile, uploadFiles } from "./s3_bucket_controller.js";
import { configureS3Client, getMulter } from "../../multer/multer.js";
import { Router } from "express";

const s3Router = Router();
const initializeRoutes = async () => {
  try {
    await configureS3Client();
    const upload = getMulter();
    s3Router
      .post("/upload_files", upload.array("files"), uploadFiles)
      .post("/upload_file", upload.single("file"), uploadFile)
      .post("/delete_all_files", deleteAllFiles)
      .post("/delete_file", deleteFile)
  } catch (e) {
    console.error("Failed to initialize S3 client and routes:", e.message);
  }
};

initializeRoutes();
export default s3Router;
