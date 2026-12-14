import {
  LETTERS,
  MAX_LENGTH,
  MIN_LENGTH,
  NUMBERS,
  SPECIALS,
  buildCharset,
  calcPasswordStrength,
  calcStrength,
  generatePassword,
  getStrengthColor,
  getStrengthLabel,
} from "@/lib/password";

describe("password helpers", () => {
  it("builds charsets according to flags", () => {
    expect(buildCharset(false, false)).toBe(LETTERS);
    expect(buildCharset(true, false)).toBe(LETTERS + NUMBERS);
    expect(buildCharset(false, true)).toBe(LETTERS + SPECIALS);
    expect(buildCharset(true, true)).toBe(LETTERS + NUMBERS + SPECIALS);
  });

  it("generates passwords clamped to MIN_LENGTH..MAX_LENGTH and rounds fractional lengths", () => {
    expect(generatePassword(0, true, true)).toHaveLength(MIN_LENGTH);
    expect(generatePassword(-10, true, true)).toHaveLength(MIN_LENGTH);
    expect(generatePassword(500, true, true)).toHaveLength(MAX_LENGTH);
    expect(generatePassword(10.6, true, true)).toHaveLength(11);

    const lettersOnly = generatePassword(20, false, false);
    expect(lettersOnly).toHaveLength(20);
    expect(/^[A-Za-z]+$/.test(lettersOnly)).toBe(true);

    const withNumbersOnly = generatePassword(32, true, false);
    expect(/^[A-Za-z0-9]+$/.test(withNumbersOnly)).toBe(true);
  });

  it("scores generator strength and password strength across edge cases", () => {
    expect(calcStrength(32, true, true)).toBe(100);
    expect(calcStrength(100, true, true)).toBe(100);
    expect(calcStrength(6, false, false)).toBeLessThan(30);

    expect(calcPasswordStrength("")).toBe(0);
    expect(calcPasswordStrength("abc")).toBeLessThan(30);
    expect(calcPasswordStrength("aaaaaaaaaaaaaaaaaaaaaaaa")).toBe(70); // max length score + lowercase only
    expect(calcPasswordStrength("Str0ng!Passw0rd#2026")).toBeGreaterThanOrEqual(80);
  });

  it("maps strength boundary scores to labels and colors", () => {
    expect(getStrengthLabel(0)).toBe("Weak");
    expect(getStrengthLabel(29)).toBe("Weak");
    expect(getStrengthLabel(30)).toBe("Fair");
    expect(getStrengthLabel(54)).toBe("Fair");
    expect(getStrengthLabel(55)).toBe("Good");
    expect(getStrengthLabel(74)).toBe("Good");
    expect(getStrengthLabel(75)).toBe("Strong");
    expect(getStrengthLabel(89)).toBe("Strong");
    expect(getStrengthLabel(90)).toBe("Very strong");
    expect(getStrengthLabel(100)).toBe("Very strong");

    expect(getStrengthColor(0)).toBe("#ef4444");
    expect(getStrengthColor(30)).toBe("#fb923c");
    expect(getStrengthColor(55)).toBe("#facc15");
    expect(getStrengthColor(75)).toBe("#a3e635");
    expect(getStrengthColor(90)).toBe("#10b981");
  });
});
