import { toUserMessage } from "../errors/index.js";
import { createGitHubClient } from "../github/client.js";
import { listIssues } from "../github/list-issues.js";
import type { ListIssuesInput } from "../schemas/index.js";

export async function handleListIssues(input: ListIssuesInput) {
  try {
    const client = createGitHubClient();
    const issues = await listIssues(client, input);

    if (issues.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: `No se encontraron issues abiertos en ${input.owner}/${input.repository}.`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(issues, null, 2),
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
