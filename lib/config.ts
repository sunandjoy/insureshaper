import { AppConfig } from '../types'

const CONFIG_KEY = 'insureshaper_config'

export function getConfig(): AppConfig {
  if (typeof window === 'undefined') {
    return {
      apiKey: '',
      apiProvider: 'deepseek',
    }
  }
  
  const data = localStorage.getItem(CONFIG_KEY)
  if (!data) {
    return {
      apiKey: '',
      apiProvider: 'deepseek',
    }
  }
  
  try {
    return JSON.parse(data)
  } catch {
    return {
      apiKey: '',
      apiProvider: 'deepseek',
    }
  }
}

export function saveConfig(config: AppConfig): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
}

export function clearConfig(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(CONFIG_KEY)
}

export function hasApiKey(): boolean {
  const config = getConfig()
  return config.apiKey.length > 0
}
