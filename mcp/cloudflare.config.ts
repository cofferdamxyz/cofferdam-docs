import { bindings, defineConfig } from "cf/config";

// The Cofferdam docs MCP server: a public, read-only Worker at
// docs.cofferdam.xyz/mcp that answers from the published developer docs.
// No account_id, no secrets, and one binding, the rate limit: nothing that
// stores or reaches user data. Deploys are made by Cofferdam's maintainers,
// never by CI.
export default defineConfig({
	worker: {
		name: "cofferdam-docs-mcp",
		compatibilityDate: "2026-05-30",
		// The MCP handler keeps a request's context with Node's AsyncLocalStorage.
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "src/index.ts",
		workersDev: false,
		previewUrls: false,
		// A query is whatever an agent's user typed. Nothing of a request is logged.
		observability: {
			enabled: false,
		},
		// A custom domain on the cofferdam.xyz zone (creates the DNS record and the
		// certificate). POST /mcp is the server; any other GET goes to the docs.
		domains: [
			"docs.cofferdam.xyz",
		],
		env: {
			DOCS_ORIGIN: bindings.text("https://cofferdam.xyz"),
			// The Host values answered, beside localhost; a browser may also call from the site.
			MCP_HOSTNAMES: bindings.text("docs.cofferdam.xyz"),
			// Per client address. Generous, because an AI provider's connector calls
			// from servers many people share.
			DOCS_MCP_RL: bindings.rateLimit({
				namespace: "1301",
				simple: {
					limit: 120,
					period: 60,
				},
			}),
		},
	},
});
