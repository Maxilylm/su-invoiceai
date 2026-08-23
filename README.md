# InvoiceAI

> Drop in a photo or scan of an invoice and get its fields back as structured JSON.

**[Live demo](https://invoiceai-mlx.vercel.app)**

Retyping invoices into a spreadsheet is manual data entry that a vision model can do. InvoiceAI reads the dropped image in the browser, converts it to a base64 data URL, and posts it to a serverless route that sends it to Llama 4 Scout on Groq with a fixed output schema. The response comes back as vendor, invoice number, dates, subtotal, tax, total, currency, and a line-item array, rendered as a table alongside a preview of the original image.

## Features

- Drag-and-drop or click-to-upload for JPG, PNG, and WebP images
- Thumbnail preview of the uploaded invoice next to the extracted results
- Fixed extraction schema: vendor, invoice number, date, due date, subtotal, tax, total, currency
- Line items broken out with description, quantity, unit price, and amount
- Copy the extracted data as formatted JSON
- Falls back to showing the raw model response when the output isn't parseable as JSON

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Tailwind CSS v4
- Groq API — `meta-llama/llama-4-scout-17b-16e-instruct` (vision)

## Running locally

```bash
npm install
npm run dev
```

Requires `GROQ_API_KEY` in `.env.local` (see `.env.example`).

---

Part of a series of 91 small web apps. [Browse them all](https://lorenzoylosada.vercel.app).
