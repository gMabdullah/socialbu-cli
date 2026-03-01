import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const DEFAULT_BASE_URL = 'https://socialbu.com/api/v1';

export interface ConfigData {
  apiKey?: string;
  baseUrl?: string;
}

function getConfigDir(): string {
  const home = os.homedir();
  return path.join(home, '.socialbu');
}

function getConfigPath(): string {
  return path.join(getConfigDir(), 'config.json');
}

export function getConfigPathForDisplay(): string {
  return getConfigPath();
}

export function loadConfig(): ConfigData {
  const configPath = getConfigPath();
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(raw) as ConfigData;
  } catch {
    return {};
  }
}

export function saveConfig(data: ConfigData): void {
  const dir = getConfigDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const configPath = getConfigPath();
  fs.writeFileSync(configPath, JSON.stringify(data, null, 2), 'utf-8');
}

export function getApiKey(): string | undefined {
  const key = process.env.SOCIALBU_API_KEY ?? loadConfig().apiKey;
  return key && key.trim() ? key : undefined;
}

export function getBaseUrl(): string {
  return process.env.SOCIALBU_BASE_URL ?? loadConfig().baseUrl ?? DEFAULT_BASE_URL;
}

export function setApiKey(apiKey: string): void {
  const config = loadConfig();
  config.apiKey = apiKey;
  saveConfig(config);
}

export function setBaseUrl(baseUrl: string): void {
  const config = loadConfig();
  config.baseUrl = baseUrl;
  saveConfig(config);
}
