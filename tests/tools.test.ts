import { describe, expect, it } from "vitest";
import {
  createCommitSchema,
  createIssueSchema,
  createRepositorySchema,
  listIssuesSchema,
} from "../src/schemas/index.js";

describe("Schemas de las tools", () => {
  it("acepta un repositorio con nombre y descripción válidos", () => {
    const result = createRepositorySchema.safeParse({
      name: "mi-proyecto-2026",
      description: "Un repositorio de prueba",
    });

    expect(result.success).toBe(true);
  });

  it("rechaza un repositorio con menos de 3 caracteres", () => {
    const result = createRepositorySchema.safeParse({
      name: "ab",
      description: "",
    });

    expect(result.success).toBe(false);
  });

  it("rechaza caracteres no permitidos en el nombre del repositorio", () => {
    const result = createRepositorySchema.safeParse({
      name: "mi_repositorio",
      description: "",
    });

    expect(result.success).toBe(false);
  });

  it("asigna 30 como límite por defecto al listar issues", () => {
    const result = listIssuesSchema.parse({
      owner: "userficticio",
      repository: "mi-proyecto",
    });

    expect(result.limit).toBe(30);
  });

  it("rechaza una ruta de archivo con '..' al crear un commit", () => {
    const result = createCommitSchema.safeParse({
      owner: "userficticio",
      repository: "mi-proyecto",
      path: "../secret.txt",
      content: "contenido",
      message: "Agrega un archivo",
    });

    expect(result.success).toBe(false);
  });

  it("acepta un issue con sus datos requeridos", () => {
    const result = createIssueSchema.safeParse({
      owner: "userficticio",
      repository: "mi-proyecto",
      title: "Error al iniciar sesión",
      body: "Pasos para reproducir el error.",
    });

    expect(result.success).toBe(true);
  });
});