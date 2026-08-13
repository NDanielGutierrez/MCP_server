import { toUserMessage } from "../errors/index.js";
import { createGitHubClient } from "../github/client.js";
import { createCommit } from "../github/create-commit.js";
import type { CreateCommitInput } from "../schemas/index.js";

export async function handleCreateCommit(input: CreateCommitInput) {
  try {
    const client = createGitHubClient();
    const commit = await createCommit(client, input);

    return {
      content: [
        {
          type: "text" as const,
          text: `Commit creado correctamente en ${commit.branch}: ${commit.message}\nArchivo: ${commit.path}\n${commit.url}`,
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
