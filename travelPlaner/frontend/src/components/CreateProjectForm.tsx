'use client';

import { useState } from 'react';
import { createProject } from '@/lib/api';
import type { Project } from '@/types';
import ErrorBanner from './ErrorBanner';

type Props = { onCreated: (project: Project) => void; onCancel: () => void };

export default function CreateProjectForm({ onCreated, onCancel }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [placeIds, setPlaceIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addPlaceRow() {
    setPlaceIds((ids) => [...ids, '']);
  }

  function updatePlace(index: number, value: string) {
    setPlaceIds((ids) => ids.map((v, i) => (i === index ? value : v)));
  }

  function removePlace(index: number) {
    setPlaceIds((ids) => ids.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const places = placeIds
        .map((id) => id.trim())
        .filter(Boolean)
        .map((external_id) => ({ external_id }));

      const project = await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        start_date: startDate || undefined,
        places: places.length > 0 ? places : undefined,
      });
      onCreated(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setLoading(false);
    }
  }

  const inputCls = 'border rounded px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400';

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg shadow p-6 border flex flex-col gap-4"
    >
      <h2 className="text-lg font-semibold">New Project</h2>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Name *</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
          placeholder="My travel project"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={`${inputCls} resize-none`}
          rows={2}
          placeholder="Optional description"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Start Date</label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Places (artwork IDs)</label>
          <button
            type="button"
            onClick={addPlaceRow}
            className="text-sm text-blue-600 hover:underline"
          >
            + Add artwork ID
          </button>
        </div>
        {placeIds.map((val, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={val}
              onChange={(e) => updatePlace(i, e.target.value)}
              className={inputCls}
              placeholder="e.g. AW123"
            />
            <button
              type="button"
              onClick={() => removePlace(i)}
              className="text-red-400 hover:text-red-600 text-lg leading-none px-1"
              aria-label="Remove"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Creating…' : 'Create'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded border hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
