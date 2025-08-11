export type AccessTokenResponse = {
  tokenType: string;
  accessToken: string;
  expiresInSeconds: number;
  acquiredAtMs: number;
};

let cachedToken: AccessTokenResponse | null = null;

function isTokenValid(token: AccessTokenResponse | null): boolean {
  if (!token) return false;
  const now = Date.now();
  const expiresAt = token.acquiredAtMs + token.expiresInSeconds * 1000;
  // Refresh 60 seconds before expiry
  return now < expiresAt - 60_000;
}

export async function getBusinessCentralAccessToken(): Promise<string> {
  if (isTokenValid(cachedToken)) {
    return cachedToken!.accessToken;
  }

  const tenantId = process.env.AZURE_TENANT_ID;
  const clientId = process.env.AZURE_CLIENT_ID;
  const clientSecret = process.env.AZURE_CLIENT_SECRET;

  if (!tenantId || !clientId || !clientSecret) {
    throw new Error(
      "Missing Azure AD credentials. Please set AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET"
    );
  }

  // For Business Central, scope should be the resource .default on v2 endpoint
  const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
  const body = new URLSearchParams();
  body.set("grant_type", "client_credentials");
  body.set("client_id", clientId);
  body.set("client_secret", clientSecret);
  body.set("scope", "https://api.businesscentral.dynamics.com/.default");

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    // Token requests must be server-side only
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to acquire token (${res.status}): ${text}`);
  }

  const data = (await res.json()) as {
    token_type: string;
    access_token: string;
    expires_in: number;
  };

  cachedToken = {
    tokenType: data.token_type,
    accessToken: data.access_token,
    expiresInSeconds: data.expires_in,
    acquiredAtMs: Date.now(),
  };

  return cachedToken.accessToken;
}


