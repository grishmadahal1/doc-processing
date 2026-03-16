export type JobStatus =
  | "pending"
  | "extracting"
  | "validating"
  | "completed"
  | "failed"
  | "dead-letter";

export interface Job {
  id: string;
  fileName: string;
  status: JobStatus;
  extraction: ExtractionResult | null;
  validation: ValidationResult | null;
  error: string | null;
  retryCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type ConfidenceLevel = "high" | "medium" | "low" | "missing";

export interface ExtractedField {
  name: string;
  value: string | null;
  confidence: ConfidenceLevel;
  pattern: string;
}

export interface ExtractionResult {
  accountHolder: ExtractedField;
  accountNumber: ExtractedField;
  bsb: ExtractedField;
  statementPeriod: ExtractedField;
  openingBalance: ExtractedField;
  closingBalance: ExtractedField;
  totalCredits: ExtractedField;
  totalDebits: ExtractedField;
}

export type FieldName = keyof ExtractionResult;

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
