import pdfParse from "pdf-parse";

class PdfExtractorService {
  async extractText(buffer: Buffer): Promise<string> {
    const result = await pdfParse(buffer);
    return result.text;
  }
}

export const pdfExtractorService = new PdfExtractorService();
