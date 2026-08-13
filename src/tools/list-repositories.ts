import { toUserMessage } from "../errors/index.js";
import { createGitHubClient } from "../github/client.js";
import { listRepositories } from "../github/list-repositories.js";

export async function handleListRepositories() {
  try {
    const client = createGitHubClient();
    const repositories = await listRepositories(client);

    if (repositories.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: "No se encontraron repositorios propios en la cuenta autenticada.",
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(repositories, null, 2),
        },
      ],
    };
  } catch (error: unknown) {
    return {
      content: [
        {
          type: "text" as const,
          text: toUserMessage(error),
        },
      ],
      isError: true,
    };
  }
}
