import {describe,expect,it,vi} from 'vitest';
import {AuthenticationError,NetworkError} from '../src/errors/index.js';
import {withRetry} from '../src/utils/retry.js';

describe('withRetry()', () => {
  it('reintenta una operacion despues de un  error de red',async ()=>{
    const operation = vi
    .fn()
    .mockRejectedValueOnce(new NetworkError("ECCONRESET"))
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
});
