import { useState } from "react";
import { Job } from "./types";
import FileUpload from "./components/FileUpload";
import StatusIndicator from "./components/StatusIndicator";
import ResultsTable from "./components/ResultsTable";
import ValidationErrors from "./components/ValidationErrors";

function App() {
  const [job, setJob] = useState<Job | null>(null);
  const [polling, setPolling] = useState(false);

  const handleUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Upload failed");

    setPolling(true);
    pollJob(data.jobId);
  };

  const pollJob = (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        const data: Job = await res.json();
        setJob(data);

        if (
          data.status === "completed" ||
          data.status === "failed" ||
          data.status === "dead-letter"
        ) {
          clearInterval(interval);
          setPolling(false);
        }
      } catch {
        clearInterval(interval);
        setPolling(false);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Document Processing Pipeline
        </h1>

        <FileUpload onUpload={handleUpload} disabled={polling} />

        {job && (
          <div className="mt-6 space-y-4">
            <StatusIndicator status={job.status} fileName={job.fileName} />

            {job.extraction && <ResultsTable extraction={job.extraction} />}

            {job.validation && !job.validation.valid && (
              <ValidationErrors errors={job.validation.errors} />
            )}

            {job.status === "dead-letter" && (
              <div className="bg-red-50 border border-red-200 rounded p-4 text-red-800 text-sm">
                Job moved to dead-letter queue after {job.retryCount} retries.
                {job.error && <p className="mt-1 font-mono">{job.error}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
