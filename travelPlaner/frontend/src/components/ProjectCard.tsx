'use client';

import { useRouter } from 'next/navigation';
import type { Project } from '@/types';
import { deleteProject } from '@/lib/api';
import StatusBadge from './StatusBadge';

type Props = { project: Project; onDeleted: (id: number) => void };

export default function ProjectCard({ project, onDeleted }: Props) {
  const router = useRouter();

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!window.confirm(`Delete project "${project.name}"?`)) return;
    try {
      await deleteProject(project.id);
      onDeleted(project.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete project');
    }
  }

  return (
    <div
      onClick={() => router.push(`/projects/${project.id}`)}
      className="bg-white rounded-lg shadow p-4 border cursor-pointer hover:shadow-md transition-shadow flex flex-col gap-2"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold text-lg leading-tight">{project.name}</h2>
        <StatusBadge status={project.status} />
      </div>

      {project.description && (
        <p className="text-sm text-gray-600 line-clamp-2">{project.description}</p>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500 mt-auto pt-2">
        <span>{project.places.length} place{project.places.length !== 1 ? 's' : ''}</span>
        {project.start_date && <span>Starts {project.start_date}</span>}
      </div>

      <button
        onClick={handleDelete}
        className="self-start text-xs text-red-500 hover:text-red-700 hover:underline"
      >
        Delete
      </button>
    </div>
  );
}
