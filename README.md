# ZeroTrace

> **100% Client-Side PII Sanitization Studio & Pre-Send Message Safety Guard**  
> *Zero Server Privacy: 0 network requests initiated after local worker initialization.*

[![Test Suite](https://img.shields.io/badge/Tests-52%2F52%20Passing-emerald)](test_engine.js)
[![Architecture](https://img.shields.io/badge/Architecture-100%25%20Client--Side-blue)](#how-it-works--local-setup)
[![License](https://img.shields.io/badge/License-MIT-slate)](LICENSE)

---

## 1. Executive Summary

**ZeroTrace** is a zero-knowledge data sanitization and message safety web application running entirely inside the user's browser. It processes text, enterprise documents, structured tables, and outgoing communications locally using browser Web Workers and WebAssembly. 

After initial asset loading, ZeroTrace requires **0 network requests**, transacting zero bytes with external servers or cloud APIs. Sensitive payloads never leave the user's device memory.

---

## 2. Chosen Vertical & Problem Statement

### Vertical
**Privacy, Data Security & Workplace Productivity**

### Problem Statement
Modern professionals routinely copy sensitive records—system debug logs, customer transaction tables, employee resumes, API responses, and database dumps—into third-party LLMs, public communication channels (Slack, Teams, Discord), customer support ticketing systems, and external vendor forms. 

Accidental disclosures of Personally Identifiable Information (PII), confidential credentials, payment tokens, and authentication secrets lead to severe regulatory non-compliance (GDPR, HIPAA, DPDP), intellectual property loss, and credential abuse. Traditional cloud-based data loss prevention (DLP) solutions introduce privacy paradoxes by sending unredacted enterprise data to secondary cloud infrastructure for analysis. ZeroTrace solves this by executing end-to-end detection, mathematical validation, and reversible pseudonymization on the client CPU.

---

## 3. Core Features & Modes

ZeroTrace operates across two specialized modes accessible through an always-visible toolbar:

### Mode 1: Document & File Sanitizer
- **Multi-Format Ingestion:** Ingests raw text, structured data (`.csv`, `.json`, `.xml`), and complex document containers (`.txt`, `.xlsx`, `.docx`, `.pdf`, `.eml`) with client-side text extraction.
- **Three Redaction Policies:**
  - **Full Redaction:** Replaces matched entities with standardized semantic tokens (`[REDACTED_CREDIT_CARD]`, `[REDACTED_EMAIL]`).
  - **Partial Mask:** Preserves format diagnostics while obscuring sensitive digits (`4532-••••-••••-5671`, `a••••r@domain.com`).
  - **Consistent Pseudonyms:** Substitutes PII with deterministic identifiers (`EMAIL_01`, `NAME_02`) maintaining referential integrity across large datasets.
- **Client-Side Reversible Vault:** Stores pseudonym-to-plaintext pairings in a volatile, in-memory cryptographic map allowing 1-click re-identification for authorized workflows.
- **Synchronized Diff Viewer:** Dual-pane visual inspection interface featuring `Edit` mode (live input editing) and `Inspect` mode (read-only synchronized diff) with entity tag chips.
- **Custom Rules & Granular Whitelisting:** Define custom regex entities with specific priority tiers or whitelist false positives inline.
- **Audit Export:** Generates downloadable SHA-256 integrity-hashed audit reports in structured JSON format recording detector runtimes, entity frequencies, and applied policies without storing raw values.

### Mode 2: Message Safety Guard
- **Pre-Send Hygiene:** Real-time conversational scanner designed for outbound messages, customer replies, Slack drafts, and generative AI prompts.
- **Threat Detection Engine:**
  - **OTPs & Security PINs:** Flags short-lived authentication codes within proximity to security keywords.
  - **Exposed Passwords & Secrets:** Detects inline password patterns (`password=...`, `pwd: ...`) and secrets.
  - **Banking & Payment Identifiers:** Intercepts Virtual Payment Addresses (UPI IDs) and Indian Financial System Codes (IFSC).
  - **High-Entropy Credentials:** Detects cloud credentials and access keys (AWS, GitHub tokens, JWTs).
  - **Suspicious Links:** Flags URL shorteners (`bit.ly`, `tinyurl`), raw IP URLs (`http://192.168.1.1`), and unencrypted login destinations.
- **Automated Threat Verdict:** Dynamically computes four-tier threat scores (`Safe`, `Low Risk`, `Moderate Risk`, `Critical Threat`) paired with actionable, plain-English advisories.
- **1-Click Copy Safe Message:** Automatically generates a scrubbed, sanitized variation of the outgoing draft ready for immediate clipboard transfer.

---

## 4. Approach & Detection Logic

ZeroTrace uses a multi-layered detection engine that combines regex pattern recognition, mathematical checksum verification, context lookarounds, and entropy heuristics.

### Detection & Validation Matrix

| Entity / Risk Type | Detection & Validation Logic | Severity Tier | Priority |
| :--- | :--- | :--- | :--- |
| **API Keys & Secrets** | High-entropy token heuristics (`AKIA[0-9A-Z]{16}`, `ghp_[A-Za-z0-9]{36}`, `Bearer ...`) | Critical | 11 |
| **Exposed Passwords** | Contextual proximity keyword matching (`password=`, `pwd:`, `secret:`) with whitespace boundary extraction | Critical | 11 |
| **Credit Cards** | `(?<!\d)` boundaries, prefix matching (Visa `4xxx`, Mastercard `5xxx`, Amex `37xx`), and **Luhn Algorithm** doubling checksum | Critical | 9 |
| **OTP / Auth Codes** | 4-to-8 digit temporal authorization numbers appearing within 30 characters of security indicators | High | 10 |
| **UPI & Banking IDs** | Regex matching banking handles (`[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}`) and RBI 11-character IFSC codes | High | 8 |
| **Aadhaar / National ID** | 12-digit Indian national identity pattern with **Verhoeff Algorithm** multiplication & permutation table verification | High | 8 |
| **Permanent Account (PAN)** | 10-character alphanumeric pattern with 4th-character entity status validation (`[ABCFGHLJPT]`) | High | 8 |
| **US SSN** | 9-digit format excluding invalid areas (`000`, `666`, `900–999`), groups (`00`), and serial sequences (`0000`) | High | 8 |
| **Email Address** | RFC 5322 compatible mailbox pattern with domain syntax validation | Medium | 10 |
| **IPv4 Address** | Boundary-enforced 4-octet parser validating each segment strictly within `0–255` (rejecting traps like `999.450.12.1`) | Medium | 7 |
| **Phone Number** | International E.164 and localized formats with digit boundary lookarounds | Medium | 5 |
| **Suspicious Links** | URL shortener domains (`bit.ly`, `t.co`), raw IPv4 hostnames, and plaintext authentication parameters | Medium | 6 |
| **Custom Rule** | User-defined regular expressions with customizable replacement tokens | Configurable | 12 |

### Span Overlap & Priority Resolution
Overlapping matches represent a significant failure mode in naive regex implementations (for instance, a 16-digit credit card number or 12-digit national ID being partially matched and broken apart by a generic 10-digit telephone pattern). 

ZeroTrace eliminates this issue through a two-stage resolution pipeline:
1. **Digit Boundary Lookarounds:** All numeric patterns employ negative lookbehind `(?<!\d)` and negative lookahead `(?!\d)` guards. A 16-digit order ID (`9876-5432-1098-7654`) that fails the Luhn checksum is never partially matched by phone or Aadhaar rules; it is flagged in the **False Positives Filtered** counter and preserved verbatim.
2. **Greedy Priority Scheduling:** When multiple pattern spans overlap in character indices `[start, end]`, ZeroTrace sorts candidates by `priority` descending, followed by match length descending. Higher-priority entities (Custom Rules: 12, Secrets: 11, Credit Cards: 9) claim the span first; lower-priority sub-matches falling within claimed intervals are discarded.

---

## 5. How It Works & Local Setup

### Architectural Data Flow
```
[ User Input / Drag & Drop ]
            │
            ▼
[ Local Web Worker Initialization ]  <── Pyodide / Native JS Engine
            │
            ▼
[ Text / Tabular Extraction ]        <── RFC 4180 State Machine Parser
            │
            ▼
[ Detection & Priority Sched ]       <── Checksum Validation (Luhn / Verhoeff)
            │
            ▼
[ Policy Transform Engine ]          <── Full Redact / Mask / Pseudonymize
            │
            ▼
[ Reactive UI Diff & Export ]        <── Synchronized Visual Diff + SHA-256 Audit
```

### Local Setup Instructions

#### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm or pnpm package manager

#### 1. Clone the Repository
```bash
git clone https://github.com/vedxnt-b/Zerotrace.git
cd Zerotrace
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Run Automated Tests
Execute the comprehensive 52-point automated test suite:
```bash
npm test
```

#### 4. Launch Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open your browser at `http://localhost:5173` to access the application.

#### 5. Build for Production
Generate the optimized, static production bundle:
```bash
npm run build
```

---

## 6. Evaluation Rubric Alignment

| Evaluation Pillar | Implementation & Verification Evidence |
| :--- | :--- |
| **Security & Zero-Knowledge** | Executes 100% inside the browser environment. Generates 0 network requests after boot. Employs DOM text node escaping to guarantee XSS safety. Ephemeral in-memory mapping vault discards data on reload. |
| **Efficiency & Performance** | Pure CSS 3D transforms (`perspective`, `rotateX/rotateY`) executed via GPU compositor. Debounced real-time typing analysis (150ms). Zero heavy external 3D engine bundles. Complete repository footprint is under 0.4 MB. |
| **Algorithmic Accuracy & Testing** | 52 automated test cases (`test_engine.js`) verifying Luhn, Verhoeff, IPv4 octets, PAN syntax, phone boundaries, overlap priority resolution, CSV cell-by-cell preservation, and reversible vault round-trips. |
| **UI/UX Craft & Ergonomics** | Enterprise Daylight aesthetic inspired by Stripe and 1Password (`#F8FAFC` canvas, `#0F172A` text, `#1D4ED8` primary accent). High-contrast visual diff viewer. Dual workspaces. Tactile cursor spotlight hover glows. |
| **Accessibility & Standards** | Full keyboard navigation (`Tab`, `Shift+Tab`), global shortcuts (`Ctrl+Shift+C`, `Ctrl+Shift+D`), explicit ARIA attributes, semantic HTML tags, and full `@media (prefers-reduced-motion: reduce)` support. |
| **Problem Statement Alignment** | Directly neutralizes data leaks in enterprise workflows by providing immediate, local, zero-leak sanitization before data is passed to external recipients or generative AI models. |

---

## 7. Assumptions & Constraints

1. **Volatile In-Memory Pseudonym Vault:** The mapping table between pseudonyms and plaintext original values is maintained in memory (`Map`) during the active session. Closing or reloading the tab purges the mapping, ensuring no plain secrets linger in unencrypted storage.
2. **Mathematical Standards Compliance:** Checksum implementations adhere strictly to ISO/IEC 7812 (Luhn credit card validation) and Dihedral Group D5 algebra (Verhoeff national identity checksums). Non-compliant inputs are designated as false-positive traps.
3. **Browser Environment:** Requires an Evergreen browser (Chrome, Edge, Firefox, Safari) with modern ES2022 and Web Worker support.
4. **Development History:** A full record of prompt evolutions, architectural iterations, and rubric alignment decisions is documented in [PROMPT_LOG.md](PROMPT_LOG.md).

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
