import { toUserMessage } from "../errors/index.js";
import { createGitHubClient } from "../github/client.js";
import { createIssue } from "../github/create-issue.js";
import type { CreateIssueInput } from "../schemas/index.js";

export async function handleCreateIssue(input: CreateIssueInput) {
  try {
    const client = createGitHubClient();
    const issue = await createIssue(client, input);

    return {
      content: [
        {
          type: "text" as const,
          text: `Issue #${issue.number} creado correctamente: ${issue.title}\n${issue.url}`,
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
