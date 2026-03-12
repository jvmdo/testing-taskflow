/**
 * Unit Tests for Auth Utilities
 *
 * Students: Implement tests for authentication utility functions.
 * Focus on validation logic and edge cases.
 *
 * Run tests: npm test
 */

import { describe, expect, it, vi } from "vitest";
import {
  getStoredToken,
  isValidEmail,
  isValidPassword,
  removeStoredToken,
  setStoredToken,
  validateLoginForm,
  validateSignupForm,
} from "../authUtils";

describe("isValidEmail", () => {
  it("should return true for valid email", () => {
    expect(isValidEmail("valid@example.com")).toBe(true);
  });

  it("should return false for email without @", () => {
    expect(isValidEmail("invalid.example.com")).toBe(false);
  });

  it("should return false for email without domain", () => {
    expect(isValidEmail("invalid@.com")).toBe(false);
  });

  it("should return false for empty string", () => {
    expect(isValidEmail("")).toBe(false);
  });
});

describe("isValidPassword", () => {
  it("should return true for password with 6+ characters", () => {
    expect(isValidPassword("123456")).toBe(true);
  });

  it("should return false for password less than 6 characters", () => {
    expect(isValidPassword("123")).toBe(false);
  });

  it("should return false for empty password", () => {
    expect(isValidPassword("")).toBe(false);
  });
});

describe("validateLoginForm", () => {
  it("should return valid for correct credentials", () => {
    const res = validateLoginForm({
      email: "valid@email.com",
      password: "123345",
    });

    expect(res.isValid).toBe(true);
  });

  it("should return email error for missing email", () => {
    const res = validateLoginForm({
      email: "",
      password: "123345",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors).toEqual(
      expect.objectContaining({ email: expect.stringMatching(/required/i) }),
    );
  });

  it("should return email error for invalid email format", () => {
    const res = validateLoginForm({
      email: "invalid.com",
      password: "123345",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors).toEqual(
      expect.objectContaining({
        email: expect.stringMatching(/(?=.*invalid)(?=.*format)/i),
      }),
    );
  });

  it("should return password error for missing password", () => {
    const res = validateLoginForm({
      email: "nice@email.net",
      password: "",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors).toEqual(
      expect.objectContaining({
        password: expect.stringMatching(/required/i),
      }),
    );
  });

  it("should return multiple errors for multiple invalid fields", () => {
    const res = validateLoginForm({
      email: "invalid.com",
      password: "",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors).toEqual(
      expect.objectContaining({
        email: expect.stringMatching(/invalid/i),
        password: expect.stringMatching(/required/i),
      }),
    );
  });
});

describe("validateSignupForm", () => {
  it("should return valid for correct input", () => {
    const res = validateSignupForm({
      name: "Be Cool",
      email: "ok@yayhooo.io",
      password: "123456",
    });

    expect(res.isValid).toBe(true);
  });

  it("should return error for missing name", () => {
    const res = validateSignupForm({
      name: "",
      email: "ok@yayhooo.io",
      password: "123456",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors.name).toMatch(/name is required/i);
  });

  it("should return error for name too short", () => {
    const res = validateSignupForm({
      name: "a",
      email: "ok@yayhooo.io",
      password: "123456",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors.name).toMatch(/at least 2/i);
  });

  it("should return error for password too short", () => {
    const res = validateSignupForm({
      name: "Jack",
      email: "ok@yayhooo.io",
      password: "123",
    });

    expect(res.isValid).toBe(false);
    expect(res.errors.password).toMatch(/at least 6/i);
  });
});

describe("Token management", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should store token in localStorage", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem");

    setStoredToken("token123");

    expect(spy).toHaveBeenCalledOnce();
  });

  it("should retrieve token from localStorage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockReturnValue("user123");

    const token = getStoredToken();

    expect(token).toBe("user123");
  });

  it("should remove token from localStorage", () => {
    const spy = vi.spyOn(Storage.prototype, "removeItem");

    removeStoredToken();

    expect(spy).toHaveBeenCalledOnce();
  });
});
