import {describe,expect,it,vi} from 'vitest';
import {AuthenticationError,NetworkError,GitHubAPIError} from '../src/errors/index.js';
import {withRetry} from '../src/utils/retry.js';

describe('withRetry()', () => {
  it('reintenta una operacion despues de un  error de red',async ()=>{
    const operation = vi
    .fn()
    .mockRejectedValueOnce(new NetworkError("ECCONNRESET"))
    .mockResolvedValueOnce("Resultado exitoso");

    const wait = vi.fn().mockResolvedValue(undefined);

    const result = await withRetry(operation,{
        baseDelayMs:10,
        wait,
    });

    expect(result).toBe("Resultado exitoso");
    expect(operation).toHaveBeenCalledTimes(2);
    expect(wait).toHaveBeenCalledWith(10);
  });

  it("no reintenta cuando el error es de autenticacion", async () => {
    const operation = vi
    .fn()
    .mockRejectedValue(new AuthenticationError("credenciales incorrectas"));

    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(
      withRetry(operation, {
        baseDelayMs: 10,
        wait,
      }),
    ).rejects.toBeInstanceOf(AuthenticationError);

    expect(operation).toHaveBeenCalledTimes(1);
    expect(wait).not.toHaveBeenCalled();
  });
  it("reintenta cuando GitHub responde con rate limit 429", async () => {
  const operation = vi
    .fn()
    .mockRejectedValueOnce(
      new GitHubAPIError(
        "API rate limit exceeded",
        429,
        "repositorio userprueba/mi-proyecto",
      ),
    )
    .mockResolvedValueOnce("resultado exitoso");

  const wait = vi.fn().mockResolvedValue(undefined);

  const result = await withRetry(operation, {
    baseDelayMs: 10,
    wait,
  });

  expect(result).toBe("resultado exitoso");
  expect(operation).toHaveBeenCalledTimes(2);
  expect(wait).toHaveBeenCalledWith(10);
});

it("aumenta la espera después de dos errores 500", async () => {
  const operation = vi
    .fn()
    .mockRejectedValueOnce(
      new GitHubAPIError("Internal Server Error", 500),
    )
    .mockRejectedValueOnce(
      new GitHubAPIError("Internal Server Error", 500),
    )
    .mockResolvedValueOnce("resultado exitoso");

  const wait = vi.fn().mockResolvedValue(undefined);

  const result = await withRetry(operation, {
    baseDelayMs: 10,
    wait,
  });

  expect(result).toBe("resultado exitoso");
  expect(operation).toHaveBeenCalledTimes(3);
  expect(wait).toHaveBeenNthCalledWith(1, 10);
  expect(wait).toHaveBeenNthCalledWith(2, 20);
});
});
