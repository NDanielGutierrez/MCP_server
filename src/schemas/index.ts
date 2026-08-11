import { title } from "node:process";
import { z } from "zod";

export const repositoryNameSchema = z
.string()
.trim()
.min(3,"el nombre del repositorio debe tener al menos 3 caracteres")
.max(100,"el nombre del repositorio no puede exceder los 100 caracteres")
.regex(/^[a-zA-Z0-9-]+$/,"El nombre del repositorio solo puede contener letras, numeros y guiones medios"

);

export const ownerSchema = z
  .string()
  .trim()
  .min(1, "El propietario del repositorio es obligatorio.")
  .max(39, "El propietario no puede superar los 39 caracteres.")
  .regex(
    /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/,
    "El propietario solo puede contener letras, números y guiones, y no puede empezar ni terminar con un guion.",
  );

  const issueTitleSchema=z
  .string()
  .trim()
  .min(1, "El titulo del issue es obligatorio")
  .max(100, "El titulo del issue no puede superar los 100 caracteres")
  
  const bodySchema = z
  .string()
  .trim()
  .max(10000, "El cuerpo del issue no puede superar los 1000 caracteres")
  .default("");

  const filePathSchema = z
  .string()
  .trim()
  .min(1, "La ruta del archivo es obligatoria")
  .max(1024,"La ruta del archivo no puede superara los 1000 caracteres")
  .refine(
    (path)=>
    !path.startsWith("/")&&
    !path.includes("\\")&&
    !path.split("/").includes(".."),
    "ruta del archivo debe ser relativa, usar '/' y no puede contener '..'."
  )
  

  const commitMessageSchema = z
  .string()
  .min(1,"el mensaje de commit es obligatorio")
  .max(1000,"el mensaje del comit no puede exceder los 1000 caracteres")

  const branchSchema = z
  .string()
  .trim()
  .min(1,"la rama no puede estar vacia")
  .max(100,"la rama no puede superar los 100")
  .regex(/^[a-zA-Z0-9_\-\/]+$/,"La rama solo puede contener letras, numeros, guiones bajos, guiones y barras")
  
  export const createRepositorySchema = z
  .object({
    name:repositoryNameSchema,
    description: z
    .string()
    .trim()
    .max(350,"la desrcipcion no puede superar los 350 caracteres")
    .default(""),
  })
  .strict()

  export const listRepositoriesSchema = z.object({}).strict();

  export const createIssueSchema = z
  .object({
    owner:ownerSchema,
    repository:repositoryNameSchema,
    title:issueTitleSchema,
    body:bodySchema,
  })
  .strict();

  export const listIssuesSchema = z
  .object({
    owner:ownerSchema,
    repository:repositoryNameSchema,
    limit: z
    .number()
    .int("El limimte debe ser un numero entero.")
    .min(1,"El limite debe ser minimo 1")
    .max(100,"el limite no puede superar los 100")
    .default(30),
  })
  .strict();

  export const createCommitSchema = z
  .object({
    owner:ownerSchema,
    repository:repositoryNameSchema,
    path:filePathSchema,
    content: z
    .string()
    .min(1, "El contenido del archivo no puede estar vacio"),
    message:commitMessageSchema,
    branch:branchSchema.optional(),
  })
  .strict();
  
  export type CreateRepositoryInput = z.infer<typeof createRepositorySchema>; 
  export type CreateIssueInput = z.infer<typeof createIssueSchema>;
  export type ListIssuesInput=z.infer<typeof listIssuesSchema>
  export type CreateCommitInput=z.infer<typeof createCommitSchema>
    

  
  