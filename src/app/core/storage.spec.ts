import { NAV_KEY, THEME_KEY, readAllowed, writeValue } from './storage';

describe('storage helpers', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('prefixes every key with the repo name', () => {
    expect(THEME_KEY).toBe('employee-managment:theme');
    expect(NAV_KEY).toBe('employee-managment:nav');
  });

  it('reads only allow-listed values', () => {
    localStorage.setItem('k', 'rail');
    expect(readAllowed(localStorage, 'k', ['full', 'rail'])).toBe('rail');
    localStorage.setItem('k', '<img onerror=x>');
    expect(readAllowed(localStorage, 'k', ['full', 'rail'])).toBeNull();
    expect(readAllowed(localStorage, 'missing', ['full', 'rail'])).toBeNull();
  });

  it('survives blocked storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readAllowed(localStorage, 'k', ['a'])).toBeNull();
    expect(() => writeValue(localStorage, 'k', 'a')).not.toThrow();
    expect(readAllowed(undefined, 'k', ['a'])).toBeNull();
  });
});
