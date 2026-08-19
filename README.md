# GitHub Automation MCP Server

Servidor MCP construido con Node.js y TypeScript para automatizar tareas frecuentes de GitHub desde un agente de IA. Se conecta por `stdio` con clientes compatibles con MCP, como Antigravity y Claude Desktop, y permite ejecutar acciones de GitHub usando lenguaje natural.

> Proyecto integrador M5 Back - Full Stack. El servidor valida las entradas con Zod, usa Octokit para la API de GitHub, transforma errores técnicos a mensajes claros y cubre la lógica con tests unitarios de Vitest.

## Qué problema resuelve

Un desarrollador puede pedirle a un agente acciones repetitivas de GitHub sin abrir manualmente cada pantalla de GitHub: crear un repositorio, abrir un issue, consultar repositorios o issues, y crear o actualizar un archivo con un commit.

El agente no tiene acceso directo a GitHub. En cambio, descubre tools MCP con descripciones y schemas de entrada; el servidor valida la solicitud y usa un token personal configurado localmente para llamar a la API oficial.

## Funcionalidades

- `list_repositories`: lista repositorios propios de la cuenta autenticada.
- `create_repository`: crea un repositorio público en la cuenta autenticada.
- `create_issue`: crea un issue en un repositorio.
- `list_issues`: lista issues abiertos de un repositorio, sin incluir pull requests.
- `create_commit`: crea o actualiza un archivo y genera un commit.
- Validación de argumentos con Zod y descripciones que el LLM puede interpretar.
- Manejo de errores de validación, autenticación, API de GitHub y red.
- Reintentos con espera exponencial para rate limit (`429`), errores `5xx` y fallos de red.
- Tests unitarios con Vitest y Octokit simulado; la suite no modifica GitHub.

## Arquitectura

```mermaid
sequenceDiagram
    participant U as Usuario
    participant H as Antigravity o Claude Desktop (Host)
    participant L as LLM (Client MCP)
    participant S as GitHub Automation MCP Server
    participant O as Octokit
    participant G as GitHub API

    U->>H: Prompt en lenguaje natural
    H->>L: Solicitud del usuario
    L->>S: tools/call por stdio con argumentos estructurados
    S->>S: Zod valida los argumentos
    S->>O: Operacion de GitHub con retry
    O->>G: Solicitud HTTPS autenticada con GITHUB_TOKEN
    G-->>O: Respuesta o error HTTP
    O-->>S: Datos de GitHub
    S-->>L: Resultado MCP o mensaje de error claro
    L-->>H: Respuesta para el usuario
```

### Capas del proyecto

```text
src/
  server.ts                 Crea el servidor MCP y registra las tools.
  schemas/index.ts          Schemas Zod, validaciones y tipos inferidos.
  github/
    client.ts               Crea el cliente autenticado de Octokit.
    <operacion>.ts          Una operacion de GitHub por archivo.
  tools/
    <tool>.ts               Adapta una operacion al formato de respuesta MCP.
  errors/index.ts           Errores propios y mensajes para el usuario.
  utils/retry.ts            Reintentos con backoff exponencial.
tests/                      Tests unitarios con Vitest y mocks.
```

La separación es intencional: una tool no conoce detalles de HTTP ni del token; las operaciones de GitHub no conocen MCP; y los schemas son el contrato único para validar y tipar argumentos.

## Requisitos

- Node.js 18 o superior.
- npm.
- Una cuenta de GitHub.
- Un GitHub Personal Access Token (PAT).
- Antigravity IDE o Claude Desktop para usar el servidor con un LLM.
- Opcional: MCP Inspector para depurar tools de forma visual.

Comprueba Node y npm:

```bash
node --version
npm --version
```

## Instalación desde cero

1. Clona el repositorio y entra a la carpeta:

```bash
git clone https://github.com/NDanielGutierrez/MCP_server.git
cd MCP_server
```

2. Instala las dependencias:

```bash
npm install
```

3. Crea tu archivo de variables de entorno a partir de la plantilla:

```bash
copy .env.example .env
```

En macOS o Linux usa:

```bash
cp .env.example .env
```

4. Abre `.env` y reemplaza el valor de ejemplo:

```env
GITHUB_TOKEN=github_pat_tu_token_real
```

5. Compila TypeScript:

```bash
npm run build
```

6. Ejecuta los tests:

```bash
npm test
```

La compilación genera `dist/server.js`, que es el archivo que deben ejecutar Antigravity, Claude Desktop o Inspector.

## Crear el GitHub Personal Access Token

El token da al servidor los permisos de la cuenta de GitHub que lo creó. Trátalo como una contraseña: nunca lo publiques, no lo pegues en prompts y no lo subas al repositorio.

GitHub recomienda tokens **fine-grained** porque permiten limitar el acceso a repositorios y permisos específicos. Para este proyecto puedes crear uno en **GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.

Configuración recomendada para las cinco tools actuales:

1. Define un nombre descriptivo, por ejemplo `github-automation-mcp`.
2. Elige una expiración corta o renovable para desarrollo.
3. Como _Resource owner_, selecciona tu cuenta personal.
4. En _Repository access_, selecciona los repositorios que usarás para pruebas. Si usarás `create_repository`, selecciona la opción que permita acceso a repositorios nuevos de tu cuenta.
5. En _Repository permissions_, configura:

| Permiso        |          Nivel | Motivo                                                                                                                |
| -------------- | -------------: | --------------------------------------------------------------------------------------------------------------------- |
| Contents       | Read and write | Leer un archivo existente y crear o actualizar su contenido con `create_commit`.                                      |
| Issues         | Read and write | Crear y listar issues.                                                                                                |
| Metadata       |           Read | Consultar datos del repositorio y su rama predeterminada.                                                             |
| Administration | Read and write | Necesario para operaciones de administración de repositorios; habilítalo si GitHub lo solicita al crear repositorios. |

Si tu cuenta o institución solo permite PAT clásico, crea uno en **Tokens (classic) > Generate new token (classic)** y selecciona:

| Scope clásico | Uso                                                                                                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `repo`        | Repositorios públicos o privados, issues y contenido de archivos. Es el scope principal del proyecto.                                                                                                          |
| `user`        | Opcional para operaciones futuras que consulten datos del usuario.                                                                                                                                             |
| `admin:org`   | No es necesario para las cinco tools actuales porque `create_repository` crea repositorios personales. Úsalo solo si más adelante agregas operaciones administrativas de organizaciones y tienes autorización. |

El token nunca concede permisos nuevos: solo puede hacer lo que ya puede hacer su propietario. Las organizaciones pueden exigir aprobación del token o bloquear ciertos tipos de PAT. Consulta la [guía de tokens personales de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) y la [tabla oficial de permisos fine-grained](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens).

## Seguridad de variables de entorno

El archivo `.env` contiene el secreto local:

```env
GITHUB_TOKEN=tu_token_aqui
```

`.env` está en `.gitignore`; `.env.example` sí se versiona porque solo documenta la variable necesaria. Si un token se publica por error, revócalo desde GitHub inmediatamente y crea otro.

## Scripts disponibles

| Comando         | Acción                                                            |
| --------------- | ----------------------------------------------------------------- |
| `npm run build` | Compila TypeScript desde `src/` hacia `dist/`.                    |
| `npm run dev`   | Ejecuta `src/server.ts` en modo desarrollo y reinicia al guardar. |
| `npm start`     | Ejecuta la versión compilada `dist/server.js`.                    |
| `npm test`      | Ejecuta la suite de Vitest una vez.                               |

En PowerShell, si `npm` muestra un error de política de ejecución, usa `npm.cmd`:

```powershell
npm.cmd test
npm.cmd run build
```

## Configurar Antigravity

1. Ejecuta primero:

```bash
npm run build
```

2. En Antigravity abre el panel **Agent**.
3. Selecciona `...` > **MCP Servers** > **Manage MCP Servers** > **View raw config**.
4. Para una configuración exclusiva de este proyecto, crea o edita `.agents/mcp_config.json` en la raíz del workspace.
5. Agrega esta configuración. Si ya existen otros servidores, agrega solo la entrada `github-automation` dentro de `mcpServers`.

```json
{
  "mcpServers": {
    "github-automation": {
      "command": "node",
      "args": ["C:/RUTA/ABSOLUTA/A/MCP_server/dist/server.js"]
    }
  }
}
```

Ejemplo en Windows para este proyecto:

```json
{
  "mcpServers": {
    "github-automation": {
      "command": "node",
      "args": ["C:/Users/BLUE PC/Desktop/source/PI5/dist/server.js"]
    }
  }
}
```

6. Guarda el archivo y reinicia Antigravity o recarga la ventana.
7. En el chat del agente, pide:

```text
Usa la tool list_repositories para mostrar mis repositorios propios de GitHub.
```

La configuración puede ser global en `~/.gemini/config/mcp_config.json` o local en `.agents/mcp_config.json`. Para este proyecto se recomienda la local, porque no activa el servidor al abrir otros workspaces. Consulta la [documentación de MCP de Antigravity](https://antigravity.google/docs/mcp).

## Configurar Claude Desktop

Este servidor fue probado correctamente con Claude Desktop.

1. Compila el proyecto con `npm run build`.
2. En Claude Desktop abre **Settings > Developer > Edit Config**.
3. Dentro de `mcpServers`, agrega:

```json
{
  "mcpServers": {
    "github-automation": {
      "command": "node",
      "args": ["C:/RUTA/ABSOLUTA/A/MCP_server/dist/server.js"]
    }
  }
}
```

4. Guarda, cierra por completo Claude Desktop y vuelve a abrirlo.
5. Verifica con este prompt:

```text
Usa la tool list_repositories y dime cuántos repositorios propios tengo.
```

Si Claude no encuentra `node`, reemplaza `"node"` por la ruta absoluta de Node.js, por ejemplo `C:/Program Files/nodejs/node.exe`.

## Verificar el servidor con MCP Inspector

MCP Inspector permite verificar las tools sin depender de un LLM. Compila y ejecuta:

```bash
npm run build
npx @modelcontextprotocol/inspector node dist/server.js
```

En PowerShell, si es necesario:

```powershell
npx.cmd @modelcontextprotocol/inspector node dist/server.js
```

Abre la URL local que muestra la terminal, normalmente `http://localhost:6274`. Conecta el servidor, abre **Tools** y confirma que aparecen las cinco tools. `list_repositories` no recibe parámetros; las demás muestran un formulario generado desde los schemas Zod.

No ejecutes `npm run dev` en otra terminal mientras Inspector ejecuta el servidor: Inspector ya inicia `dist/server.js` como proceso hijo.

## Tools y prompts efectivos

Los prompts siguientes son intencionalmente específicos. Nombran la acción, el repositorio y los datos necesarios; así el LLM puede seleccionar la tool correcta y completar sus argumentos con menor ambigüedad.

### `list_repositories`

Lista los repositorios propios de la cuenta autenticada, ordenados por actualización. No recibe parámetros.

| Parámetros | Tipo | Descripción                                      |
| ---------- | ---- | ------------------------------------------------ |
| Ninguno    | -    | La cuenta se identifica mediante `GITHUB_TOKEN`. |

Prompt:

```text
Usa list_repositories para mostrar mis repositorios propios de GitHub.
```

### `create_repository`

Crea un repositorio **público** en la cuenta autenticada.

| Parámetro     | Tipo   | Reglas                                                                   |
| ------------- | ------ | ------------------------------------------------------------------------ |
| `name`        | string | Obligatorio. Entre 3 y 100 caracteres; letras, números y guiones medios. |
| `description` | string | Opcional. Máximo 350 caracteres.                                         |

Prompt:

```text
Crea un repositorio público llamado pi5-prueba-2026-08-13 con la descripción "Repositorio temporal para demostrar mi MCP Server".
```

### `create_issue`

Crea un issue en un repositorio existente.

| Parámetro    | Tipo   | Reglas                                                     |
| ------------ | ------ | ---------------------------------------------------------- |
| `owner`      | string | Obligatorio. Usuario u organización propietaria.           |
| `repository` | string | Obligatorio. Nombre válido de repositorio.                 |
| `title`      | string | Obligatorio. Máximo 100 caracteres.                        |
| `body`       | string | Opcional. Descripción detallada, máximo 10 000 caracteres. |

Prompt:

```text
En el repositorio NDanielGutierrez/pi5-prueba-2026-08-13, crea un issue con título "Agregar README" y body "Documentar instalación, configuración y uso del MCP Server".
```

### `list_issues`

Lista los issues abiertos de un repositorio. Los pull requests se excluyen porque GitHub los modela internamente como issues.

| Parámetro    | Tipo   | Reglas                                           |
| ------------ | ------ | ------------------------------------------------ |
| `owner`      | string | Obligatorio. Usuario u organización propietaria. |
| `repository` | string | Obligatorio. Nombre válido de repositorio.       |
| `limit`      | number | Opcional. Entero entre 1 y 100; por defecto 30.  |

Prompt:

```text
Lista hasta 10 issues abiertos del repositorio NDanielGutierrez/pi5-prueba-2026-08-13. No incluyas pull requests.
```

### `create_commit`

Crea un archivo o actualiza uno existente en un repositorio y genera un commit. Si no se indica `branch`, usa la rama predeterminada del repositorio. El servidor convierte el contenido de texto a Base64 porque ese es el formato requerido por GitHub.

| Parámetro    | Tipo   | Reglas                                                                        |
| ------------ | ------ | ----------------------------------------------------------------------------- |
| `owner`      | string | Obligatorio. Usuario u organización propietaria.                              |
| `repository` | string | Obligatorio. Nombre válido de repositorio.                                    |
| `path`       | string | Obligatorio. Ruta relativa con `/`; no permite rutas absolutas, `\\` ni `..`. |
| `content`    | string | Obligatorio. Contenido completo del archivo.                                  |
| `message`    | string | Obligatorio. Mensaje del commit.                                              |
| `branch`     | string | Opcional. Rama destino, por ejemplo `main` o `feature/login`.                 |

Prompt:

```text
En NDanielGutierrez/pi5-prueba-2026-08-13, crea o actualiza el archivo README.md con el contenido "# Repositorio de prueba\n\nCreado desde mi MCP Server." y crea el commit con mensaje "docs: agrega README inicial" en la rama main.
```

## Validación, errores y reintentos

Cada tool tiene un schema Zod. El schema valida el formato antes de llamar a GitHub y también describe los parámetros para el LLM. Ejemplos:

- Un nombre de repositorio de menos de 3 caracteres se rechaza.
- Un `path` con `../` se rechaza.
- Un `limit` mayor a 100 se rechaza.
- Campos extra se rechazan mediante `.strict()`.

Los errores se clasifican en:

| Tipo                  | Ejemplo                             | Comportamiento                             |
| --------------------- | ----------------------------------- | ------------------------------------------ |
| `ValidationError`     | Argumentos inválidos.               | Devuelve un mensaje claro; no reintenta.   |
| `AuthenticationError` | Token inexistente o inválido.       | Pide revisar `GITHUB_TOKEN`; no reintenta. |
| `GitHubAPIError`      | `404`, `403`, `422`, `429` o `5xx`. | Traduce el error a lenguaje natural.       |
| `NetworkError`        | Fallo temporal de conexión.         | Se puede reintentar.                       |

El retry usa hasta tres intentos y backoff exponencial para errores temporales:

```text
Intento 1 falla -> espera 1 segundo
Intento 2 falla -> espera 2 segundos
Intento 3 falla -> devuelve el error traducido
```

No reintenta errores de validación, autenticación o `404`, porque esperar no puede corregirlos.

## Testing

Ejecuta:

```bash
npm test
```

La suite usa Vitest y mocks de Octokit. Esto permite comprobar validaciones, transformación de datos, errores, retry y handlers MCP sin crear repositorios, issues o commits reales durante los tests.

Cobertura actual:

- Schemas válidos, inválidos, valores por defecto y rutas inseguras.
- Traducción de errores de autenticación, red y API.
- Reintentos por red, rate limit `429` y errores `500`.
- Creación del cliente Octokit sin token real.
- Listado y creación de repositorios con Octokit simulado.
- Respuestas MCP de `list_repositories` y `create_repository`.

## Troubleshooting

### `GITHUB_TOKEN` no está configurado o es inválido

Verifica que exista `.env` en la raíz, no solo `.env.example`:

```env
GITHUB_TOKEN=tu_token_real
```

No agregues comillas ni espacios. Reinicia el cliente MCP después de guardar el archivo.

### `401 Bad credentials`

El token es incorrecto, expiró o fue revocado. Crea uno nuevo y reemplázalo en `.env`.

### `403` o falta de permisos

Revisa permisos del token y tus permisos sobre el repositorio. En organizaciones, verifica si el token requiere aprobación o autorización SSO. Para crear o modificar archivos, `Contents: Read and write` es necesario; para issues, `Issues: Read and write`.

### `404 El repositorio ... no fue encontrado`

Confirma `owner` y `repository`. El owner puede ser tu usuario o una organización. Para repositorios privados, el token también debe tener acceso a ese repositorio.

### `422` al crear un repositorio

Suele indicar que el nombre ya existe o no cumple las reglas. Usa un nombre único de 3 a 100 caracteres, con letras, números y guiones medios.

### GitHub rate limit (`429`)

El servidor reintenta automáticamente hasta tres veces con espera progresiva. Si persiste, espera un momento antes de repetir la solicitud.

### Antigravity o Claude Desktop no muestra la tool

1. Ejecuta `npm run build`.
2. Confirma que la ruta de `dist/server.js` sea absoluta y correcta en la configuración MCP.
3. Confirma que `node` esté disponible; en Windows, prueba con la ruta absoluta a `node.exe`.
4. Reinicia por completo Antigravity o Claude Desktop.
5. Ejecuta Inspector para separar un problema del server de uno del cliente MCP.

### PowerShell bloquea `npm`

Usa los ejecutables `.cmd`:

```powershell
npm.cmd test
npm.cmd run build
npx.cmd @modelcontextprotocol/inspector node dist/server.js
```

## Decisiones técnicas

- **MCP por stdio:** el cliente inicia el proceso local y se comunica con mensajes JSON-RPC por entrada/salida estándar. Por eso el servidor usa `console.error`, no `console.log`, para logs: `stdout` queda reservado para el protocolo.
- **Zod como contrato único:** valida argumentos y permite inferir tipos TypeScript con `z.infer`, sin duplicar interfaces.
- **Una operación por archivo:** cada acción de GitHub vive en `src/github/<operacion>.ts`, lo que mantiene responsabilidades pequeñas y pruebas localizadas.
- **Inyección de Octokit:** las operaciones reciben un cliente como argumento. Producción usa el cliente real y los tests usan mocks, por lo que la suite no toca GitHub.
- **Errores propios:** la aplicación no entrega mensajes técnicos de Octokit directamente al LLM; los traduce a instrucciones accionables.
- **Commit de archivos:** GitHub requiere Base64 y, al actualizar un archivo existente, su `sha`. El servidor consulta el archivo, obtiene el `sha` si existe y usa el endpoint de crear o actualizar contenido.

## Estado del proyecto

Las cinco tools obligatorias están implementadas y verificadas en MCP Inspector. `list_repositories` también fue probado desde Claude Desktop. Los tests unitarios se ejecutan con Vitest y la compilación se realiza con TypeScript.

## Diagrama de FLujo

```mermaid
flowchart TD
    A["1. Usuario escribe un prompt<br/>en Antigravity o Claude Desktop"]
    B["2. LLM + cliente MCP<br/>elige create_repository"]
    C["3. src/server.ts<br/>encuentra la tool registrada"]
    D["4. src/schemas/index.ts<br/>createRepositorySchema valida name y description"]
    E{"¿Input válido?"}
    V["MCP devuelve error de validación<br/>GitHub no recibe ninguna llamada"]

    F["5. src/tools/create-repository.ts<br/>handleCreateRepository(input)"]
    G["6. src/github/client.ts<br/>createGitHubClient() lee GITHUB_TOKEN"]
    H{"¿Token disponible?"}
    I["src/errors/index.ts<br/>AuthenticationError → mensaje claro"]

    J["7. src/github/create-repository.ts<br/>createRepository(client, input)"]
    K["8. src/utils/retry.ts<br/>withRetry ejecuta la operación"]
    L["9. Octokit llama a GitHub API<br/>repos.createForAuthenticatedUser()"]
    M{"¿GitHub responde correctamente?"}

    N["Convierte respuesta a RepositorySummary"]
    O["Vuelve a src/tools/create-repository.ts"]
    P["Respuesta MCP:<br/>nombre y URL del repositorio"]
    Q["10. LLM comunica el resultado<br/>al usuario"]

    R{"¿Error temporal?<br/>red, 429 o 5xx"}
    S{"¿Quedan intentos?<br/>máximo 3"}
    T["Espera con backoff exponencial<br/>1 s → 2 s"]
    U["src/errors/index.ts<br/>GitHubAPIError o NetworkError<br/>→ mensaje claro para el LLM"]

    A --> B --> C --> D --> E
    E -- "No" --> V
    E -- "Sí" --> F --> G --> H
    H -- "No" --> I
    H -- "Sí" --> J --> K --> L --> M
    M -- "Sí" --> N --> O --> P --> Q
    M -- "No" --> R
    R -- "Sí" --> S
    S -- "Sí" --> T --> L
    S -- "No" --> U
    R -- "No" --> U
```
