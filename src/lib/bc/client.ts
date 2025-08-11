import { getBusinessCentralAccessToken } from "./auth";

export type BusinessCentralConfig = {
  tenantId: string; // Azure AD tenant (directory) ID used by Business Central
  environment: string; // e.g. Production or Sandbox
  companyId: string; // GUID of the company
  apiVersion?: string; // default v2.0
  region?: string; // default api.businesscentral.dynamics.com
};

export function getBaseUrl(config: BusinessCentralConfig): string {
  const apiVersion = config.apiVersion ?? "v2.0";
  const region = config.region ?? "api.businesscentral.dynamics.com";
  // Standard BC API base: https://api.businesscentral.dynamics.com/v2.0/{tenant}/{environment}/api/v2.0
  return `https://${region}/v2.0/${encodeURIComponent(config.tenantId)}/${encodeURIComponent(config.environment)}/api/${apiVersion}`;
}

export async function bcGet<T>(
  path: string,
  config: BusinessCentralConfig
): Promise<T> {
  const token = await getBusinessCentralAccessToken();
  const baseUrl = getBaseUrl(config);
  const url = `${baseUrl}/${path}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Business Central GET ${url} failed (${res.status}): ${text}`);
  }

  return (await res.json()) as T;
}

export type Customer = {
  id: string;
  number: string;
  displayName: string;
  balance?: number;
};

export async function listCustomers(config: BusinessCentralConfig): Promise<Customer[]> {
  // Entity path relative to base: companies({companyId})/customers
  const companyId = config.companyId;
  if (!companyId) throw new Error("Missing Business Central companyId");
  const path = `companies(${encodeURIComponent(companyId)})/customers`;
  const data = await bcGet<{ value: Customer[] }>(path, config);
  return data.value;
}


