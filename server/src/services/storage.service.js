import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { b2Client } from "../config/b2.config.js";
import { ENV } from "../config/env.config.js";
import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

const uploadFile = async ({ file, storageKey }) => {
  if (!file || !storageKey) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "File and storage key are required."
    );
  }

  try {
    await b2Client.send(
      new PutObjectCommand({
        Bucket: ENV.B2_BUCKET_NAME,
        Key: storageKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentLength: file.size,
      })
    );

    return {
      storageKey,
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size,
    };
  } catch (error) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "File upload failed."
    );
  }
};

const deleteFile = async ({ storageKey }) => {
  if (!storageKey) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Storage key is required.");
  }

  try {
    await b2Client.send(
      new DeleteObjectCommand({
        Bucket: ENV.B2_BUCKET_NAME,
        Key: storageKey,
      })
    );

    return true;
  } catch (error) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "File deletion failed."
    );
  }
};

export { uploadFile, deleteFile };
