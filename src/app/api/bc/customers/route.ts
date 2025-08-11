import { NextRequest } from "next/server";
import { listCustomers } from "@/src/lib/bc/client";

export async function GET(req: NextRequest) {
  try {
    const environment = process.env.BC_ENVIRONMENT ?? "Production";
    const tenantId = process.env.AZURE_TENANT_ID ?? "";
    const companyId = process.env.BC_COMPANY_ID ?? "";
    const apiVersion = process.env.BC_API_VERSION ?? "v2.0";
    if (!tenantId || !companyId) {
      return new Response(
        JSON.stringify({ error: "Missing AZURE_TENANT_ID or BC_COMPANY_ID env vars" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const customers = await listCustomers({ tenantId, environment, companyId, apiVersion });
    return new Response(JSON.stringify({ customers }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}


