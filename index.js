/**
 * Master HTTP Relay VPN - Cloudflare Worker
 * Acts as a lightweight Exit Node over HTTPS.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/") {
      return new Response("Master HTTP Relay VPN Exit Node Active", {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    }

    try {
      const data = await request.text();
      const payload = JSON.parse(atob(data));

      const target = payload.target;
      const method = payload.method || "GET";
      const headers = payload.headers || {};
      const body = payload.body ? atob(payload.body) : undefined;

      const response = await fetch(target, {
        method,
        headers,
        body,
      });

      const responseText = await response.text();

      const responsePayload = {
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: btoa(responseText),
      };

      return new Response(
        btoa(JSON.stringify(responsePayload)),
        { headers: { "Content-Type": "text/plain" } }
      );

    } catch (error) {
      return new Response(
        JSON.stringif({ error: error.toString() }),
        { status: 500 }
      );
    }
  },
};
