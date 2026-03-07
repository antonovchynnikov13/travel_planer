export type Place = {
  id: number;
  project_id: number;
  external_id: string;
  name: string;
  notes: string | null;
  is_visited: boolean;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: number;
  name: string;
  description: string | null;
  start_date: string | null;
  status: 'active' | 'completed';
  created_at: string;
  updated_at: string;
  places: Place[];
};

export type ProjectCreate = {
  name: string;
  description?: string;
  start_date?: string;
  places?: { external_id: string }[];
};
