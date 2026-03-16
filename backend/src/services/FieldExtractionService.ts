import {
  ConfidenceLevel,
  ExtractedField,
  ExtractionResult,
} from "../models/Job";

interface PatternRule {
  pattern: RegExp;
  confidence: ConfidenceLevel;
  label: string;
}

const FIELD_PATTERNS: Record<string, PatternRule[]> = {
  accountHolder: [
    {
      pattern: /(?:account\s*holder|account\s*name|name)\s*[:\-]\s*(.+)/i,
      confidence: "high",
      label: "explicit-label",
    },
    {
      pattern: /(?:mr|mrs|ms|dr|miss)\.?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/,
      confidence: "medium",
      label: "title-prefix",
    },
  ],
  accountNumber: [
    {
      pattern: /(?:account\s*(?:no|number|#))\s*[:\-]\s*(\d{6,12})/i,
      confidence: "high",
      label: "explicit-label",
    },
    {
      pattern: /(?:acc(?:t)?\.?\s*#?\s*[:\-]?\s*)(\d{6,12})/i,
      confidence: "medium",
      label: "abbreviated-label",
    },
  ],
  bsb: [
    {
      pattern: /(?:bsb)\s*[:\-]\s*(\d{3}[\-\s]?\d{3})/i,
      confidence: "high",
      label: "explicit-label",
    },
    {
      pattern: /(\d{3}[\-]\d{3})(?=\s)/,
      confidence: "low",
      label: "pattern-match",
    },
  ],
  statementPeriod: [
    {
      pattern:
        /(?:statement\s*period|period)\s*[:\-]\s*(\d{1,2}[\s\/\-]\w+[\s\/\-]\d{2,4}\s*(?:to|[-–])\s*\d{1,2}[\s\/\-]\w+[\s\/\-]\d{2,4})/i,
      confidence: "high",
      label: "explicit-label",
    },
    {
      pattern:
        /(\d{1,2}[\s\/\-]\w{3,9}[\s\/\-]\d{2,4})\s*(?:to|[-–])\s*(\d{1,2}[\s\/\-]\w{3,9}[\s\/\-]\d{2,4})/i,
      confidence: "medium",
      label: "date-range",
    },
  ],
  openingBalance: [
    {
      pattern:
        /(?:opening\s*balance|balance\s*brought?\s*forward|b\/f)\s*[:\-]?\s*\$?([\d,]+\.?\d*)/i,
      confidence: "high",
      label: "explicit-label",
    },
  ],
  closingBalance: [
    {
      pattern:
        /(?:closing\s*balance|balance\s*carried?\s*forward|c\/f)\s*[:\-]?\s*\$?([\d,]+\.?\d*)/i,
      confidence: "high",
      label: "explicit-label",
    },
  ],
  totalCredits: [
    {
      pattern:
        /(?:total\s*credits?|credits?\s*total)\s*[:\-]?\s*\$?([\d,]+\.?\d*)/i,
      confidence: "high",
      label: "explicit-label",
    },
    {
      pattern: /credits?\s*[:\-]?\s*\$?([\d,]+\.?\d*)/i,
      confidence: "medium",
      label: "short-label",
    },
  ],
  totalDebits: [
    {
      pattern:
        /(?:total\s*debits?|debits?\s*total)\s*[:\-]?\s*\$?([\d,]+\.?\d*)/i,
      confidence: "high",
      label: "explicit-label",
    },
    {
      pattern: /debits?\s*[:\-]?\s*\$?([\d,]+\.?\d*)/i,
      confidence: "medium",
      label: "short-label",
    },
  ],
};

class FieldExtractionService {
  extract(text: string): ExtractionResult {
    const result: Record<string, ExtractedField> = {};

    for (const [fieldName, rules] of Object.entries(FIELD_PATTERNS)) {
      result[fieldName] = this.extractField(fieldName, text, rules);
    }

    return result as unknown as ExtractionResult;
  }

  private extractField(
    name: string,
    text: string,
    rules: PatternRule[]
  ): ExtractedField {
    for (const rule of rules) {
      const match = text.match(rule.pattern);
      if (match) {
        const value =
          name === "statementPeriod" && match[2]
            ? `${match[1]} to ${match[2]}`
            : match[1].trim();
        return {
          name,
          value,
          confidence: rule.confidence,
          pattern: rule.label,
        };
      }
    }

    return { name, value: null, confidence: "missing", pattern: "none" };
  }
}

export const fieldExtractionService = new FieldExtractionService();
