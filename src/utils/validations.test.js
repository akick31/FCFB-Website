import { validateEmail, isStrongPassword } from './validations';

test('valid email formats pass', () => {
    expect(validateEmail('coach@example.com')).toBe(true);
    expect(validateEmail('a.b+c@sub.domain.io')).toBe(true);
});

test('malformed emails fail', () => {
    expect(validateEmail('')).toBe(false);
    expect(validateEmail('no-at-sign.com')).toBe(false);
    expect(validateEmail('missing@tld')).toBe(false);
    expect(validateEmail('space in@x.com')).toBe(false);
});

test('passwords shorter than 8 characters are rejected', () => {
    expect(isStrongPassword('')).toBe(false);
    expect(isStrongPassword('Abc!234')).toBe(false);
    expect(isStrongPassword('Abc!2345678'.slice(0, 7))).toBe(false);
});

test('passwords up to 72 characters are accepted when they contain a special character', () => {
    expect(isStrongPassword('Abc!2345')).toBe(true);
    expect(isStrongPassword('a'.repeat(71) + '!')).toBe(true);
});

test('passwords longer than 72 characters are rejected even with a special character', () => {
    expect(isStrongPassword('a'.repeat(72) + '!')).toBe(false);
    expect(isStrongPassword('a'.repeat(255) + '!')).toBe(false);
});

test('passwords without a special character are rejected', () => {
    expect(isStrongPassword('abcdefgh')).toBe(false);
    expect(isStrongPassword('abcde123')).toBe(false);
});
