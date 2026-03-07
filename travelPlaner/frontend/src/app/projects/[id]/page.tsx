'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { getProject, addPlace } from '@/lib/api';
import type { Project, Place } from '@/types';
import PlaceCard from '@/components/PlaceCard';
import StatusBadge from '@/components/StatusBadge';
import ErrorBanner from '@/components/ErrorBanner';

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = Number(id);

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [externalId, setExternalId] = useState('');
  const [addingPlace, setAddingPlace] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  async function fetchProject() {
    setLoading(true);
    setError(null);
    try {
      const data = await getProject(projectId);
      setProject(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  function handlePlaceUpdate(updated: Place) {
    setProject((prev) =>
      prev
        ? { ...prev, places: prev.places.map((p) => (p.id === updated.id ? updated : p)) }
        : prev
    );
  }

  async function handleAddPlace(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = externalId.trim();
    if (!trimmed) return;
    setAddingPlace(true);
    setAddError(null);
    try {
      const place = await addPlace(projectId, trimmed);
      setProject((prev) => (prev ? { ...prev, places: [...prev.places, place] } : prev));
      setExternalId('');
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Failed to add place');
    } finally {
      setAddingPlace(false);
    }
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (error) return <ErrorBanner message={error} onDismiss={() => setError(null)} />;
  if (!project) return null;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/projects" className="text-sm text-blue-600 hover:underline">
        ← Back to projects
      </Link>

      <div className="bg-white rounded-lg shadow p-6 border flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <StatusBadge status={project.status} />
        </div>
        {project.description && <p className="text-gray-600">{project.description}</p>}
        {project.start_date && (
          <p className="text-sm text-gray-500">Start date: {project.start_date}</p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Places ({project.places.length})</h2>

        {addError && <ErrorBanner message={addError} onDismiss={() => setAddError(null)} />}

        <form onSubmit={handleAddPlace} className="flex gap-2">
          <input
            value={externalId}
            onChange={(e) => setExternalId(e.target.value)}
            placeholder="Artwork / place ID"
            className="border rounded px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="submit"
            disabled={addingPlace}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 text-sm"
          >
            {addingPlace ? 'Adding…' : 'Add Place'}
          </button>
        </form>

        {project.places.length === 0 ? (
          <p className="text-gray-500 text-sm">No places added yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {project.places.map((place) => (
              <PlaceCard key={place.id} place={place} onUpdate={handlePlaceUpdate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
