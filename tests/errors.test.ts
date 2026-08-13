import { describe, expect, it } from "vitest";
import {
  toUserMessage,
  AuthenticationError,
  NetworkError,
  GitHubAPIError,
} from "../src/errors";

describe("Transformacion de errores", () => {
  it("Traduce un error 404 de GitHub a lenguaje natural", () => {
    const error = new GitHubAPIError(
      "No encontrado",
      404,
      "repositorio userprueba/mi-proyecto",
    );
    expect(toUserMessage(error)).toBe(
      "El repositorio userprueba/mi-proyecto no fue encontrado. Verifica el nombre e intenta de nuevo.",
    );
  });
});

it("oculta detalles tecnicos de un error de autenticacion", () => {
  const error = new AuthenticationError("Token Invalido");

  expect(toUserMessage(error)).toBe(
    "No fue posible autenticarte con GitHub. Verifica que GITHUB_TOKEN esté configurado y sea válido.",
  );
});

it("Traduce un error de red a un mensaje accionable", () => {
  const error = new NetworkError("Sin conexion");
  expect(toUserMessage(error)).toBe(
    "No se pudo conectar con GitHub. Verifica tu conexión e intenta de nuevo.",
  );
});
