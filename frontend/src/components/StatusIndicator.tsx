import { JobStatus } from "../types";

interface Props {
  status: JobStatus;
  fileName: string;
}

const STATUS_CONFIG: Record<
  JobStatus,
  { label: string; color: string; animate: boolean }
> = {
  pending: { label: "Pending", color: "bg-gray-400", animate: true },
  extracting: { label: "Extracting text", color: "bg-blue-500", animate: true },
  validating: { label: "Validating", color: "bg-yellow-500", animate: true },
  completed: { label: "Completed", color: "bg-green-500", animate: false },
  failed: { label: "Validation failed", color: "bg-orange-500", animate: false },
  "dead-letter": { label: "Dead-letter", color: "bg-red-600", animate: false },
};

export default function StatusIndicator({ status, fileName }: Props) {
  const config = STATUS_CONFIG[status];

  return (
    <div className="flex items-center gap-3 bg-white rounded-lg border p-4">
      <span className="relative flex h-3 w-3">
        {config.animate && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.color} opacity-75`}
          />
        )}
        <span
          className={`relative inline-flex rounded-full h-3 w-3 ${config.color}`}
        />
      </span>
      <div>
        <p className="text-sm font-medium text-gray-900">{config.label}</p>
        <p className="text-xs text-gray-500">{fileName}</p>
      </div>
    </div>
  );
}
