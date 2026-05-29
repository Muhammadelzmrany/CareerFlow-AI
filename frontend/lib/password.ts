export type PasswordCheck = {
  label: string;
  passed: boolean;
};

export function getPasswordChecks(password: string): PasswordCheck[] {
  return [
    { label: "12+ characters", passed: password.length >= 12 },
    { label: "Lowercase letter", passed: /[a-z]/.test(password) },
    { label: "Uppercase letter", passed: /[A-Z]/.test(password) },
    { label: "Number", passed: /\d/.test(password) },
    { label: "Symbol", passed: /[^A-Za-z0-9]/.test(password) }
  ];
}

export function isStrongPassword(password: string) {
  return getPasswordChecks(password).every((check) => check.passed);
}
