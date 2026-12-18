const PASSWORD_KEY = 'govind_vision_demo_password';

export function getDemoPassword(): string {
  return sessionStorage.getItem(PASSWORD_KEY) || '';
}

export function setDemoPassword(password: string): void {
  sessionStorage.setItem(PASSWORD_KEY, password);
}

export function clearDemoPassword(): void {
  sessionStorage.removeItem(PASSWORD_KEY);
}
