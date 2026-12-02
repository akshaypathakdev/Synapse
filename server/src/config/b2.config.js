import dns from "node:dns";
import { S3Client } from "@aws-sdk/client-s3";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { ENV } from "./env.config.js";

// Prefer IPv4 addresses over IPv6.
dns.setDefaultResultOrder("ipv4first");

// Backblaze B2 connection.
const b2Client = new S3Client({
  endpoint: ENV.B2_ENDPOINT,

  region: ENV.B2_REGION,

  credentials: {
    accessKeyId: ENV.B2_KEY_ID,
    secretAccessKey: ENV.B2_APPLICATION_KEY,
  },

  // Retry transient connection and server errors.
  maxAttempts: 5,

  // Configure HTTP connection behavior.
  requestHandler: new NodeHttpHandler({
    connectionTimeout: 15000,
    requestTimeout: 120000,
    socketTimeout: 120000,
  }),
});

export { b2Client };
