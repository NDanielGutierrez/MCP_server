import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import dotenv from "dotenv";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { listRepositoriesSchema } from "./schemas/index.js";
import { handleListRepositories } from "./tools/list-repositories.js";
import { createRepositorySchema } from "./schemas/index.js";
import { handleCreateRepository } from "./tools/create-repository.js";
import { createIssueSchema } from "./schemas/index.js";
import { handleCreateIssue } from "./tools/create-issue.js";
import { listIssuesSchema } from "./schemas/index.js";
import { handleListIssues } from "./tools/list-issues.js";
import { createCommitSchema } from "./schemas/index.js";
import { handleCreateCommit } from "./tools/create-commit.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, "../.env") });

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

server.registerTool(
  "create_repository",
  {
    title: "Crear repositorio",
    description:
      "Crea un repositorio público en la cuenta de GitHub autenticada.",
    inputSchema: createRepositorySchema,
  },
  async (input) => handleCreateRepository(input),
);

server.registerTool(
  "create_issue",
  {
    title: "Crear issue",
    description:
      "Crea un issue en un repositorio de GitHub indicando propietario, repositorio, título y descripción.",
    inputSchema: createIssueSchema,
  },
  async (input) => handleCreateIssue(input),
);

server.registerTool(
  "list_issues",
  {
    title: "Listar issues abiertos",
    description:
      "Lista los issues abiertos de un repositorio de GitHub. No incluye pull requests.",
    inputSchema: listIssuesSchema,
  },
  async (input) => handleListIssues(input),
);
server.registerTool(
  "create_commit",
  {
    title: "Crear o actualizar archivo con commit",
    description:
      "Crea o actualiza un archivo en un repositorio de GitHub y genera un commit. Requiere propietario, repositorio, ruta, contenido y mensaje; la rama es opcional.",
    inputSchema: createCommitSchema,
  },
  async (input) => handleCreateCommit(input),
);
