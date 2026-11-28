interface Window {
  pettoPreferences: { allowed(): boolean; saveTheme(value: string): void; clear(): void };
}
