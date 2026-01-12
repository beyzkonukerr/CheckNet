/**
 * API Versioning Utility
 * 
 * Handles API version negotiation and request routing
 */

const API_VERSION = import.meta.env.VITE_API_VERSION || 'v1';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface ApiVersion {
  version: string;
  baseUrl: string;
  deprecated?: boolean;
  sunsetDate?: string;
}

export const API_VERSIONS: ApiVersion[] = [
  {
    version: 'v1',
    baseUrl: `${API_BASE_URL}/v1`,
    deprecated: false,
  },
  // Future versions can be added here
  // {
  //   version: 'v2',
  //   baseUrl: `${API_BASE_URL}/v2`,
  //   deprecated: false,
  // },
];

export function getCurrentApiVersion(): string {
  return API_VERSION;
}

export function getApiBaseUrl(version?: string): string {
  const targetVersion = version || API_VERSION;
  const apiVersion = API_VERSIONS.find((v) => v.version === targetVersion);

  if (!apiVersion) {
    console.warn(`API version ${targetVersion} not found, using default`);
    return API_VERSIONS[0].baseUrl;
  }

  if (apiVersion.deprecated) {
    console.warn(
      `API version ${targetVersion} is deprecated${apiVersion.sunsetDate ? ` and will be sunset on ${apiVersion.sunsetDate}` : ''}`
    );
  }

  return apiVersion.baseUrl;
}

export function buildApiUrl(endpoint: string, version?: string): string {
  const baseUrl = getApiBaseUrl(version);
  // Remove leading slash from endpoint if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${baseUrl}/${cleanEndpoint}`;
}

export function getLatestApiVersion(): string {
  // Find the latest non-deprecated version
  const latest = API_VERSIONS
    .filter((v) => !v.deprecated)
    .sort((a, b) => b.version.localeCompare(a.version))[0];

  return latest?.version || API_VERSIONS[0].version;
}

