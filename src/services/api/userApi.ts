
import { apiRequest } from './apiClient';

export type ApiUser = {
  id: string;
  email: string;
  displayName: string;
  role: 'PASSENGER' | 'DRIVER';
};

type GetUsersResponse = {
  success: boolean;
  users: ApiUser[];
};

type CreateUserResponse = {
  success: boolean;
  message?: string;
  user: ApiUser;
};

// Get all demo users
export async function getUsers(): Promise<ApiUser[]> {
  const response = await apiRequest<GetUsersResponse>('/api/users');
  return response.users;
}

// Create a demo account for either role
export async function createDemoUser(
  email: string,
  displayName: string,
  role: 'PASSENGER' | 'DRIVER',
): Promise<CreateUserResponse> {
  return apiRequest<CreateUserResponse>('/api/users', {
    method: 'POST',
    body: {
      email: email.trim().toLowerCase(),
      displayName: displayName.trim(),
      role,
    },
  });
}
