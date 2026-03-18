"use client";

import { useState, useCallback } from "react";

interface LineItem {
  description: string;
  quantity: number | null;
  unit_price: number | null;
  amount: number;
}

interface InvoiceData {
  vendor?: string;
  invoice_number?: string | null;
  date?: string | null;
  due_date?: string | null;
  subtotal?: number | null;
  tax?: number | null;
  total?: number;
  currency?: string;
  line_items?: LineItem[];
  raw?: string;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<InvoiceData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setData(null);
    setCopied(false);

    // Preview
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    // Convert to base64
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setLoading(true);
      try {
        const res = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64 }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Extraction failed");
        } else {
          setData(json.data);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Network error");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const copyJson = () => {
    if (!data) return;
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="border-b border-zinc-800 px-6 py-4">
        <h1 className="text-xl font-semibold tracking-tight">
          InvoiceAI
          <span className="ml-2 text-sm font-normal text-zinc-500">
            Extract structured data from invoices
          </span>
        </h1>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col gap-6">
        {/* Upload area */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-zinc-700 rounded-xl p-8 text-center hover:border-zinc-500 transition-colors cursor-pointer"
          onClick={() => document.getElementById("file-input")?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <div className="text-zinc-400 text-lg mb-1">
            Drop an invoice image here or click to upload
          </div>
          <div className="text-zinc-600 text-sm">JPG, PNG, or WebP</div>
        </div>

        {/* Preview */}
        {preview && (
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Invoice preview"
              className="max-h-64 rounded-lg border border-zinc-800"
            />
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-zinc-600 border-t-zinc-200" />
            <p className="mt-3 text-zinc-400">Extracting invoice data...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-950/50 border border-red-800 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Results */}
        {data && !data.raw && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Extracted Data</h2>
              <button
                onClick={copyJson}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium transition-colors"
              >
                {copied ? "Copied!" : "Copy as JSON"}
              </button>
            </div>

            {/* Summary table */}
            <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ["Vendor", data.vendor],
                    ["Invoice #", data.invoice_number],
                    ["Date", data.date],
                    ["Due Date", data.due_date],
                    ["Subtotal", data.subtotal != null ? `${data.currency ?? ""} ${data.subtotal}` : null],
                    ["Tax", data.tax != null ? `${data.currency ?? ""} ${data.tax}` : null],
                    ["Total", data.total != null ? `${data.currency ?? ""} ${data.total}` : null],
                  ]
                    .filter(([, v]) => v != null)
                    .map(([label, value]) => (
                      <tr key={label as string} className="border-b border-zinc-800 last:border-0">
                        <td className="px-4 py-3 font-medium text-zinc-400 w-36">
                          {label as string}
                        </td>
                        <td className="px-4 py-3">{value as string}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Line items */}
            {data.line_items && data.line_items.length > 0 && (
              <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
                <div className="px-4 py-3 border-b border-zinc-800 font-medium text-zinc-400 text-sm">
                  Line Items
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="px-4 py-2 text-left">Description</th>
                      <th className="px-4 py-2 text-right">Qty</th>
                      <th className="px-4 py-2 text-right">Unit Price</th>
                      <th className="px-4 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.line_items.map((item, i) => (
                      <tr key={i} className="border-b border-zinc-800 last:border-0">
                        <td className="px-4 py-2">{item.description}</td>
                        <td className="px-4 py-2 text-right text-zinc-400">
                          {item.quantity ?? "—"}
                        </td>
                        <td className="px-4 py-2 text-right text-zinc-400">
                          {item.unit_price ?? "—"}
                        </td>
                        <td className="px-4 py-2 text-right font-medium">{item.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Raw fallback */}
        {data?.raw && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Raw Response</h2>
              <button
                onClick={copyJson}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium transition-colors"
              >
                {copied ? "Copied!" : "Copy as JSON"}
              </button>
            </div>
            <pre className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-sm overflow-x-auto whitespace-pre-wrap">
              {data.raw}
            </pre>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800 px-6 py-3 text-center text-zinc-600 text-xs">
        Powered by Groq &amp; Llama 3.2 Vision
      </footer>
    </div>
  );
}
