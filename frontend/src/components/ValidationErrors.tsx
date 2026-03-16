import { ValidationError } from "../types";

interface Props {
  errors: ValidationError[];
}

export default function ValidationErrors({ errors }: Props) {
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
      <h3 className="text-sm font-medium text-orange-800 mb-2">
        Validation Issues
      </h3>
      <ul className="space-y-1">
        {errors.map((err, i) => (
          <li key={i} className="text-sm text-orange-700">
            <span className="font-medium">{err.field}:</span> {err.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
