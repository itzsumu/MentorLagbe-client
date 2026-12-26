import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

console.log("Better Auth Server URL:", SERVER_URL);

export const authClient = createAuthClient({
  baseURL: SERVER_URL || "http://localhost:5000",
  plugins: [jwtClient()],
});