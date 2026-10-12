// Registration adds no composition or length rules; hosted auth retains its safeguards.
export function hasRegistrationPassword(password: string): boolean {
  return password.length > 0;
}