import { toUserMessage } from "../errors/index.js";
import { createGitHubClient } from "../github/client.js";
import { createRepository } from "../github/create-repository.js";
import type { CreateRepositoryInput } from "../schemas/index.js";

export async function handleCreateRepository(input: CreateRepositoryInput) {
  try {
    const client = createGitHubClient();
    const repository = await createRepository(client, input);

    return {
      content: [
        {
          type: "text" as const,
          text: `Repositorio creado correctamente: ${repository.fullName}\n${repository.url}`,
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
