import { describe, expect, it } from "vitest";
import { Octokit } from "@octokit/rest";
import { AuthenticationError } from "../src/errors/index.js";
import { createGitHubClient } from "../src/github/client.js";

describe("createGitHubClient", () => {
  it("crea un cliente Octokit cuando recibe un token", () => {
    const client = createGitHubClient("token-de-prueba");

    expect(client).toBeInstanceOf(Octokit);
  });

  it("lanza AuthenticationError cuando no existe un token", () => {
    expect(() => createGitHubClient("")).toThrow(AuthenticationError);
  });
});
