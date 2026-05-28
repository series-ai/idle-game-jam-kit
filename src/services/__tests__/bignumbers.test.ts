import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@series-inc/rundot-game-sdk/api', () => import('../__mocks__/rundot-game-sdk'));

import RundotGameAPI, { resetRundotMock, FakeDecimal } from '../__mocks__/rundot-game-sdk';
import {
  normalize,
  format,
  formatDecimal,
  geometricSeriesCost,
  maxAffordable,
  serialize,
  deserialize,
  BE_PREFIX,
  KitNumberError,
} from '../bignumbers';

beforeEach(() => {
  resetRundotMock();
});

describe('normalize', () => {
  it('delegates to the SDK and returns a Decimal', () => {
    const d = normalize('BE:1.23e9');
    expect(RundotGameAPI.numbers.normalize).toHaveBeenCalledWith('BE:1.23e9');
    expect(d).toBeInstanceOf(FakeDecimal);
  });

  it('throws KitNumberError on a non-finite number', () => {
    expect(() => normalize(NaN)).toThrow(KitNumberError);
  });

  it('throws KitNumberError when the SDK rejects the value', () => {
    RundotGameAPI.numbers.normalize.mockImplementationOnce(() => {
      throw new Error('bad BE string');
    });
    expect(() => normalize('BE:garbage')).toThrow(KitNumberError);
  });
});

describe('format', () => {
  it('re-exports the idle presentation formatter', () => {
    expect(format(1_500_000)).toBe('1.50M');
  });
});

describe('formatDecimal', () => {
  it('uses the SDK incremental formatter', () => {
    formatDecimal(new FakeDecimal('1e9'));
    expect(RundotGameAPI.numbers.format.incremental).toHaveBeenCalled();
  });
});

describe('geometricSeriesCost / maxAffordable', () => {
  it('forwards args to the SDK cost calc', () => {
    geometricSeriesCost(10, 1.15, 0, 25);
    expect(RundotGameAPI.numbers.calculateGeometricSeriesCost).toHaveBeenCalledWith(10, 1.15, 0, 25);
  });

  it('forwards args to the SDK max-affordable calc', () => {
    RundotGameAPI.numbers.calculateMaxAffordableDecimal.mockReturnValueOnce(7);
    expect(maxAffordable(1000, 10, 1.15, 0)).toBe(7);
  });
});

describe('serialize / deserialize', () => {
  it('prefixes a serialized Decimal with BE:', () => {
    expect(serialize(new FakeDecimal('1.23e9'))).toBe(`${BE_PREFIX}1.23e9`);
  });

  it('does not double-prefix an already-prefixed body', () => {
    expect(serialize(new FakeDecimal('BE:9'))).toBe('BE:9');
  });

  it('deserialize round-trips through normalize', () => {
    const d = deserialize('BE:42');
    expect(RundotGameAPI.numbers.normalize).toHaveBeenCalledWith('BE:42');
    expect(d).toBeInstanceOf(FakeDecimal);
  });

  it('throws KitNumberError on an empty string', () => {
    expect(() => deserialize('')).toThrow(KitNumberError);
  });
});
