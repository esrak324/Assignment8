export interface PasswordCheck {
  id: string;
  label: string;
  passed: boolean;
}

export function evaluatePassword(password: string): {
  checks: PasswordCheck[];
  isValid: boolean;
  score: number;
  strengthLabel: 'Weak' | 'Fair' | 'Good' | 'Strong';
} {
  const checks: PasswordCheck[] = [
    { id: 'length', label: 'At least 8 characters', passed: password.length >= 8 },
    { id: 'upper', label: 'One uppercase letter (A–Z)', passed: /[A-Z]/.test(password) },
    { id: 'lower', label: 'One lowercase letter (a–z)', passed: /[a-z]/.test(password) },
    { id: 'number', label: 'One number (0–9)', passed: /[0-9]/.test(password) },
    { id: 'special', label: 'One special character (!@#$...)', passed: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = checks.filter((c) => c.passed).length;
  const isValid = score === checks.length;

  let strengthLabel: 'Weak' | 'Fair' | 'Good' | 'Strong' = 'Weak';
  if (score === 5) strengthLabel = 'Strong';
  else if (score >= 4) strengthLabel = 'Good';
  else if (score >= 2) strengthLabel = 'Fair';

  return { checks, isValid, score, strengthLabel };
}
