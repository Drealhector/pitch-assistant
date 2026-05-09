/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PLACEHOLDER — generated for real by `npx convex dev`.
 * This stub lets the project type-check before Convex is initialised.
 * Once you run `npx convex dev`, this file is overwritten with typed
 * references to your actual functions.
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as channel from "../channel.js";
import type * as pitches from "../pitches.js";

declare const fullApi: ApiFromModules<{
  channel: typeof channel;
  pitches: typeof pitches;
}>;

export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
