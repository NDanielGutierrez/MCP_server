import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({
  name: "github-automation-mcp",
  version: "1.0.0",
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("MCP Server de GitHub iniciado");
}

main().catch((error: unknown) => {
  console.error("No se pudo iniciar el MCP Server:", error);
  process.exit(1);
});