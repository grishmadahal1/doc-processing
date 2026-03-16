import { ExtractionResult, ExtractedField, ConfidenceLevel } from "../types";

interface Props {
  extraction: ExtractionResult;
}

const FIELD_LABELS: Record<string, string> = {
  accountHolder: "Account Holder",
  accountNumber: "Account Number",
  bsb: "BSB",
  statementPeriod: "Statement Period",
  openingBalance: "Opening Balance",
  closingBalance: "Closing Balance",
  totalCredits: "Total Credits",
  totalDebits: "Total Debits",
};

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  high: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-orange-100 text-orange-800",
  missing: "bg-red-100 text-red-800",
};

export default function ResultsTable({ extraction }: Props) {
  const fields = Object.entries(extraction) as [string, ExtractedField][];

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="text-left px-4 py-2 font-medium text-gray-600">
              Field
            </th>
            <th className="text-left px-4 py-2 font-medium text-gray-600">
              Value
            </th>
            <th className="text-left px-4 py-2 font-medium text-gray-600">
              Confidence
            </th>
            <th className="text-left px-4 py-2 font-medium text-gray-600">
              Pattern
            </th>
          </tr>
        </thead>
        <tbody>
          {fields.map(([key, field]) => (
            <tr key={key} className="border-b last:border-0">
              <td className="px-4 py-2 font-medium text-gray-900">
                {FIELD_LABELS[key] || key}
              </td>
              <td className="px-4 py-2 text-gray-700 font-mono">
                {field.value ?? "—"}
              </td>
              <td className="px-4 py-2">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${CONFIDENCE_STYLES[field.confidence]}`}
                >
                  {field.confidence}
                </span>
              </td>
              <td className="px-4 py-2 text-gray-500 text-xs">
                {field.pattern}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
