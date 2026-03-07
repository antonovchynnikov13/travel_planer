'use client';

type Props = { message: string; onDismiss: () => void };

export default function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <div className="bg-red-50 border border-red-400 text-red-700 p-3 rounded flex items-start justify-between gap-2">
      <span>{message}</span>
      <button
        onClick={onDismiss}
        className="text-red-500 hover:text-red-700 font-bold leading-none"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
