import type { Project, Place, ProjectCreate } from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body.detail ?? JSON.stringify(body);
    } catch {
      // keep default message
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const getProjects = (): Promise<Project[]> =>
  request('/api/v1/projects/');

export const getProject = (id: number): Promise<Project> =>
  request(`/api/v1/projects/${id}`);

export const createProject = (data: ProjectCreate): Promise<Project> =>
  request('/api/v1/projects/', { method: 'POST', body: JSON.stringify(data) });

export const deleteProject = (id: number): Promise<void> =>
  request(`/api/v1/projects/${id}`, { method: 'DELETE' });

export const getPlaces = (projectId: number): Promise<Place[]> =>
  request(`/api/v1/projects/${projectId}/places/`);

export const addPlace = (projectId: number, external_id: string): Promise<Place> =>
  request(`/api/v1/projects/${projectId}/places/`, {
    method: 'POST',
    body: JSON.stringify({ external_id }),
  });

export const updatePlace = (
  projectId: number,
  placeId: number,
  data: Partial<Pick<Place, 'is_visited' | 'notes'>>
): Promise<Place> =>
  request(`/api/v1/projects/${projectId}/places/${placeId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
