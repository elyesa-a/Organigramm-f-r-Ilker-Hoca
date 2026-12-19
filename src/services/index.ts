import { ApiRepository } from './apiRepository';
import { LocalAuthService, type AuthService } from './auth';
import { LocalStorageRepository } from './localRepository';
import type { DataRepository } from './repository';

export const authService: AuthService = new LocalAuthService();

function createRepository(): DataRepository {
  const backend = import.meta.env.VITE_DATA_BACKEND ?? 'local';
  if (backend === 'api' && import.meta.env.VITE_API_URL) {
    return new ApiRepository(import.meta.env.VITE_API_URL, () => authService.getToken());
  }
  return new LocalStorageRepository();
}

export const repository: DataRepository = createRepository();
