import { validateClient, type ClientConfig } from "../client";
import { demoClient } from "./demo";
import { sampleClient } from "./sample";

/** Register each client here. The key is the NEXT_PUBLIC_CLIENT value. */
const registry: Record<string, ClientConfig> = {
  demo: demoClient,
  sample: sampleClient,
};

const wanted = process.env.NEXT_PUBLIC_CLIENT ?? "demo";

if (!registry[wanted]) {
  throw new Error(
    `Unknown client "${wanted}". Known clients: ${Object.keys(registry).join(", ")}`,
  );
}

/** The client this build is for (validated at build time). */
export const activeClient: ClientConfig = validateClient(registry[wanted]);
