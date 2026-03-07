'use client';

import { useState } from 'react';
import type { Place } from '@/types';
import { updatePlace } from '@/lib/api';
import ErrorBanner from './ErrorBanner';

type Props = { place: Place; onUpdate: (updated: Place) => void };

export default function PlaceCard({ place, onUpdate }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleMarkVisited() {
    setLoading(true);
    setError(null);
    try {
      const updated = await updatePlace(place.project_id, place.id, { is_visited: true });
      onUpdate(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update place');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-4 border flex flex-col gap-2">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-semibold">{place.name}</p>
          <p className="text-xs text-gray-500">ID: {place.external_id}</p>
          {place.notes && <p className="text-sm text-gray-600 mt-1">{place.notes}</p>}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          {place.is_visited ? (
            <span className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
              Visited
            </span>
          ) : (
            <button
              onClick={handleMarkVisited}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              {loading ? 'Saving…' : 'Mark visited'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
