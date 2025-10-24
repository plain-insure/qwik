/*
 * WHAT IS THIS FILE?
 *
 * It's the entry point for the Azure Static Web Apps middleware when building for production.
 *
 * Learn more about the Azure Static Web Apps integration here:
 * - https://qwik.dev/docs/deployments/azure-swa/
 *
 */
import {
  createQwikCity,
  type PlatformAzure,
} from "@builder.io/qwik-city/middleware/azure-swa";
import { app } from "@azure/functions";
import qwikCityPlan from "@qwik-city-plan";
import { manifest } from "@qwik-client-manifest";
import render from "./entry.ssr";

declare global {
  interface QwikCityPlatform extends PlatformAzure {}
}

const handler = createQwikCity({
  render,
  qwikCityPlan,
  manifest,
});

// Azure Functions v4: Register the handler with the app
app.http("render", {
  methods: [
    "CONNECT",
    "DELETE",
    "GET",
    "HEAD",
    "OPTIONS",
    "PATCH",
    "POST",
    "PUT",
    "TRACE",
  ],
  authLevel: "anonymous",
  handler,
});
