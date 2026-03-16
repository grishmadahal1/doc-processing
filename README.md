# Document Processing Pipeline

Accepts PDF financial statement uploads, extracts structured fields with confidence scoring, validates against a schema (including balance integrity), and routes failures to a dead-letter queue with retry logic.

## Architecture

```
Frontend (React + Tailwind)  →  Express API  →  Bull Queue (Redis)  →  Pipeline
                                                                         ├─ PDF text extraction
                                                                         ├─ Regex field extraction + confidence scoring
                                                                         ├─ Schema validation + balance check
                                                                         └─ Dead-letter queue (3 retries)
```

**Extracted fields:** Account Holder, Account Number, BSB, Statement Period, Opening Balance, Closing Balance, Total Credits, Total Debits.

**Confidence levels:** `high` (explicit label match), `medium` (abbreviated/partial match), `low` (pattern-only match), `missing` (not found).

## Quickstart

### With Docker Compose (recommended)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Redis: localhost:6379

### Without Docker

```bash
# Backend
cd backend
npm install
npm run dev          # Runs on :4000, uses in-process queue (no Redis needed)

# Frontend (separate terminal)
cd frontend
npm install
npm run dev          # Runs on :3000, proxies /api to :4000
```

To use Bull + Redis locally, set `REDIS_URL`:

```bash
REDIS_URL=redis://localhost:6379 npm run dev
```

## API

| Method | Endpoint        | Description                  |
|--------|-----------------|------------------------------|
| POST   | /api/upload     | Upload PDF (multipart/form)  |
| GET    | /api/jobs/:id   | Get job status and results   |
| GET    | /api/jobs       | List all jobs                |
| GET    | /health         | Health check                 |

## AWS Lambda Deployment

The Express app exports a Lambda handler via `serverless-http`.

1. **Build:**
   ```bash
   cd backend
   npm install
   npm run build
   ```

2. **Deploy with AWS SAM or Serverless Framework:**

   Example `template.yaml` (SAM):
   ```yaml
   AWSTemplateFormatVersion: '2010-09-09'
   Transform: AWS::Serverless-2016-10-31

   Resources:
     DocPipelineFunction:
       Type: AWS::Serverless::Function
       Properties:
         Handler: dist/lambda.handler
         Runtime: nodejs20.x
         MemorySize: 512
         Timeout: 30
         Events:
           Api:
             Type: Api
             Properties:
               Path: /{proxy+}
               Method: ANY
   ```

3. **Deploy:**
   ```bash
   sam build && sam deploy --guided
   ```

   The Lambda deployment uses the in-process queue (no Redis required). For production with Redis, point `REDIS_URL` to an ElastiCache instance.

## Project Structure

```
backend/
  src/
    models/          # Job, ExtractionResult, ValidationResult types
    repositories/    # JobRepository (in-memory, exported singleton)
    services/        # PipelineService, FieldExtractionService, ValidationService,
                     # PdfExtractorService, QueueService (Bull or in-process)
    controllers/     # UploadController, JobController
    app.ts           # Express app with route wiring
    server.ts        # HTTP server entry point
    lambda.ts        # AWS Lambda handler
frontend/
  src/
    components/      # FileUpload, StatusIndicator, ResultsTable, ValidationErrors
    App.tsx          # Main app with upload + polling
docker-compose.yml   # Redis + backend + frontend
```

## Design Decisions

- **Controller → Service → Repository** — simple layered architecture with direct imports.
- **Queue fallback** — if `REDIS_URL` is not set, uses an in-process queue (processes jobs in-memory). For Lambda and local dev without Redis.
- **Confidence scoring** — each regex pattern is ranked. The first matching pattern (highest confidence) wins.
- **Balance integrity check** — validates `opening + credits - debits = closing` within $0.01 tolerance.
