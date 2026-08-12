import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { listRepositoriesSchema } from "./schemas/index.js";
import { handleListRepositories } from "./tools/list-repositories.js";

const server = new McpServer({
  name: "github-automation-mcp",
  version: "1.0.0",
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("MCP Server de GitHub iniciado");
}

server.registerTool(
  "list_repositories",
  {
    title: "Listar repositorios",
    description:
      "Lista los repositorios propios de la cuenta de GitHub autenticada.",
    inputSchema: listRepositoriesSchema,
  },
  async () => handleListRepositories(),
);

main().catch((error: unknown) => {
  console.error("No se pudo iniciar el MCP Server:", error);
  process.exit(1);
});
