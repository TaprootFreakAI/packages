const mockCall = jest.fn();

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useCallback: (fn: unknown) => fn,
  useMemo: (factory: () => unknown) => factory(),
}));

jest.mock('../hooks/api.hook', () => ({
  useApi: () => ({ call: mockCall }),
  ResponseType: { JSON: 'json', TEXT: 'text', BLOB: 'blob' },
}));

jest.mock('../contexts/fiat.context', () => ({
  useFiatContext: () => ({ currencies: [] }),
}));

import { useBuy } from '../hooks/buy.hook';

describe('useBuy simulatePaymentFor', () => {
  beforeEach(() => {
    mockCall.mockReset();
  });

  it('books the simulated transfer on the buy route with the session token', async () => {
    mockCall.mockResolvedValue(undefined);

    await expect(
      useBuy().simulatePaymentFor(17, { amount: 100, currency: 'CHF', idempotencyKey: 'request-31' }),
    ).resolves.toBeUndefined();

    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockCall).toHaveBeenCalledWith({
      url: 'buy/17/simulatePayment',
      method: 'PUT',
      data: { amount: 100, currency: 'CHF', idempotencyKey: 'request-31' },
    });
  });

  it('passes API errors through', async () => {
    const error = { statusCode: 403, message: 'Payment simulation is only available on DEV, LOC and STG' };
    mockCall.mockRejectedValue(error);

    await expect(useBuy().simulatePaymentFor(17, { amount: 100, currency: 'EUR' })).rejects.toBe(error);
  });
});
