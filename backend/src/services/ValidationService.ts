import {
  ExtractionResult,
  FieldName,
  ValidationError,
  ValidationResult,
} from "../models/Job";

const REQUIRED_FIELDS: FieldName[] = [
  "accountHolder",
  "accountNumber",
  "bsb",
  "statementPeriod",
  "openingBalance",
  "closingBalance",
  "totalCredits",
  "totalDebits",
];

class ValidationService {
  validate(extraction: ExtractionResult): ValidationResult {
    const errors: ValidationError[] = [];

    for (const field of REQUIRED_FIELDS) {
      const extracted = extraction[field];
      if (!extracted.value) {
        errors.push({
          field,
          message: `Missing required field: ${field}`,
        });
      }
    }

    if (extraction.bsb.value) {
      const normalized = extraction.bsb.value.replace(/\s/g, "");
      if (!/^\d{3}-?\d{3}$/.test(normalized)) {
        errors.push({
          field: "bsb",
          message: `Invalid BSB format: ${extraction.bsb.value}`,
        });
      }
    }

    if (extraction.accountNumber.value) {
      if (!/^\d{6,12}$/.test(extraction.accountNumber.value)) {
        errors.push({
          field: "accountNumber",
          message: `Invalid account number: ${extraction.accountNumber.value}`,
        });
      }
    }

    this.checkBalanceIntegrity(extraction, errors);

    return { valid: errors.length === 0, errors };
  }

  private checkBalanceIntegrity(
    extraction: ExtractionResult,
    errors: ValidationError[]
  ): void {
    const opening = this.parseAmount(extraction.openingBalance.value);
    const closing = this.parseAmount(extraction.closingBalance.value);
    const credits = this.parseAmount(extraction.totalCredits.value);
    const debits = this.parseAmount(extraction.totalDebits.value);

    if (
      opening === null ||
      closing === null ||
      credits === null ||
      debits === null
    ) {
      return;
    }

    const expected = opening + credits - debits;
    const diff = Math.abs(expected - closing);

    if (diff > 0.01) {
      errors.push({
        field: "balanceIntegrity",
        message: `Balance mismatch: opening ($${opening}) + credits ($${credits}) - debits ($${debits}) = $${expected.toFixed(2)}, but closing is $${closing}`,
      });
    }
  }

  private parseAmount(value: string | null): number | null {
    if (!value) return null;
    const cleaned = value.replace(/,/g, "");
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }
}

export const validationService = new ValidationService();
