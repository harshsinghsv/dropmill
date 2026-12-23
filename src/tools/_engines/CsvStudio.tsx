import { useMemo, useState } from "react";
import Papa from "papaparse";
import type { ToolComponentProps } from "@/engines/types";
import { SectionCard, SourceActions, CopyButton, DownloadButton, downloadBlob, PipeBar, TEXTAREA_CLS } from "./ui";

const operations = {
  "csv-studio": "Explore",
  "csv-analyzer": "Profile",
  "csv-cleaner": "Clean",
  "csv-chart": "Chart",
  "csv-duplicates": "Duplicates",
  "csv-missing": "Missing values",
  "csv-split-column": "Split column",
  "csv-merge-columns": "Merge columns",
  "csv-sort-filter": "Sort & filter",
};
type Operation = keyof typeof operations;

export function CsvStudio({
  id,
  value,
  change,
  error,
  onPipe,
}: {
  id: string;
  value: string;
  change: (next: string) => void;
  error: string;
  onPipe: ToolComponentProps["onPipe"];
}) {
  const [mode, setMode] = useState<Operation>(id in operations ? (id as Operation) : "csv-studio");
  const [format, setFormat] = useState<"JSON" | "CSV" | "Table">(id === "csv-studio" ? "JSON" : "Table");
  const [column, setColumn] = useState(id === "csv-chart" ? 2 : 0);
  const [other, setOther] = useState(1);
  const [separator, setSeparator] = useState(" ");
  const [query, setQuery] = useState("");
  const [desc, setDesc] = useState(false);
  const parsed = useMemo(() => Papa.parse<string[]>(value, { skipEmptyLines: "greedy" }), [value]);
  const [head = [], ...rows] = parsed.data;
  const col = column < head.length ? column : 0;
  const second = other < head.length ? other : Math.max(0, head.length - 1);
  const names = head.map((h, i) => h.trim() || "Column " + (i + 1));
  const message =
    error ||
    parsed.errors.find((e) => e.type !== "Delimiter")?.message ||
    (rows.some((row) => row.length !== head.length)
      ? "Some rows have a different number of fields than the header."
      : "") ||
    (new Set(names).size !== names.length ? "Give each column a unique name." : "");
  let fields = names,
    data = rows;
  if (mode === "csv-analyzer") {
    fields = ["Column", "Filled", "Missing", "Unique"];
    data = names.map((name, i) => {
      const values = rows.map((r) => r[i]?.trim()).filter(Boolean);
      return [name, String(values.length), String(rows.length - values.length), String(new Set(values).size)];
    });
  } else if (mode === "csv-cleaner" || mode === "csv-duplicates") {
    const seen = new Set<string>();
    data = rows
      .map((row) => (mode === "csv-cleaner" ? row.map((v) => v.trim()) : row))
      .filter((row) => {
        const key = JSON.stringify(row),
          duplicate = seen.has(key);
        seen.add(key);
        return !duplicate;
      });
  } else if (mode === "csv-missing") data = rows.filter((row) => row.some((v) => !v.trim()));
  else if (mode === "csv-sort-filter") {
    data = rows
      .filter((r) => r[col]?.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => (a[col] || "").localeCompare(b[col] || "", undefined, { numeric: true }) * (desc ? -1 : 1));
  } else if (mode === "csv-split-column") {
    fields = [...names, names[col] + " 1", names[col] + " 2"];
    data = rows.map((r) => {
      const v = r[col] || "",
        i = separator ? v.indexOf(separator) : -1;
      return [...r, i < 0 ? v : v.slice(0, i), i < 0 ? "" : v.slice(i + separator.length)];
    });
  } else if (mode === "csv-merge-columns") {
    fields = [...names, "Merged"];
    data = rows.map((r) => [...r, [r[col], r[second]].join(separator)]);
  }
  const json = format === "JSON";
  const result =
    !value.trim() || message
      ? ""
      : json
        ? JSON.stringify(
            data.map((row) => Object.fromEntries(fields.map((h, i) => [h, row[i]]))),
            null,
            2,
          )
        : Papa.unparse([fields, ...data], { escapeFormulae: /^(?:[=@\t\r]|[+-](?![\d.\s()-]*$))/ });
  const chart = mode === "csv-chart";
  const numeric = rows.slice(0, 100).map((row) => Number(row[col]));
  const max = Math.max(1, ...numeric.filter(Number.isFinite).map(Math.abs));
  const columns = names.map((name, i) => (
    <option key={i} value={i}>
      {name}
    </option>
  ));
  return (
    <div className="space-y-4">
      <div className="data-controls">
        <select
          aria-label="CSV operation"
          value={mode}
          onChange={(e) => {
            setMode(e.target.value as Operation);
            setFormat("Table");
            if (e.target.value === "csv-chart")
              setColumn(Math.max(0, rows[0]?.findIndex((x) => x.trim() !== "" && Number.isFinite(+x)) ?? 0));
          }}
        >
          {Object.entries(operations).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        {["csv-chart", "csv-sort-filter", "csv-merge-columns", "csv-split-column"].includes(mode) && (
          <select aria-label="Column" value={col} onChange={(e) => setColumn(+e.target.value)}>
            {columns}
          </select>
        )}
        {mode === "csv-merge-columns" && (
          <select aria-label="Second column" value={second} onChange={(e) => setOther(+e.target.value)}>
            {columns}
          </select>
        )}
        {["csv-merge-columns", "csv-split-column"].includes(mode) && (
          <label>
            Separator <input className="w-16" value={separator} onChange={(e) => setSeparator(e.target.value)} />
          </label>
        )}
        {mode === "csv-sort-filter" && (
          <>
            <input
              aria-label="Filter"
              placeholder="Filter rows"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={() => setDesc(!desc)}>{desc ? "Descending" : "Ascending"}</button>
          </>
        )}
        <span>
          {rows.length.toLocaleString()} rows · {head.length} columns
        </span>
        {!chart && (
          <div className="view-switch">
            {(["JSON", "Table", "CSV"] as const).map((f) => (
              <button key={f} aria-pressed={format === f} onClick={() => setFormat(f)}>
                {f}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="editor-pair">
        <SectionCard title="Source" right={<SourceActions value={value} onChange={change} />}>
          <textarea
            aria-label="Source CSV"
            spellCheck={false}
            className={TEXTAREA_CLS}
            value={value}
            onChange={(e) => change(e.target.value)}
            placeholder="Paste CSV here or open a file"
          />
        </SectionCard>
        <SectionCard
          title={chart ? "Column chart" : "Transformed output"}
          right={
            <>
              <CopyButton value={result} />
              {result && (
                <DownloadButton
                  label="Download"
                  onClick={() =>
                    downloadBlob(
                      new Blob([result], { type: json ? "application/json" : "text/csv" }),
                      json ? "output.json" : "output.csv",
                    )
                  }
                />
              )}
            </>
          }
        >
          {message ? (
            <div className="editor-surface" role="alert">
              {message}
            </div>
          ) : chart ? (
            <div className="editor-surface">
              {numeric.some(Number.isFinite)
                ? numeric.map((v, i) => (
                    <div key={i} className="flex gap-3 items-center py-2">
                      <span className="w-24 truncate">{rows[i][0]}</span>
                      <div className="flex-1">
                        <div
                          className="h-4 bg-blue-500 rounded"
                          style={{ width: (Number.isFinite(v) ? (Math.abs(v) / max) * 100 : 0) + "%" }}
                        />
                      </div>
                      <span>{rows[i][col]}</span>
                    </div>
                  ))
                : "Choose a numeric column."}
              {rows.length > 100 && <small>Showing the first 100 rows.</small>}
            </div>
          ) : format === "Table" ? (
            <div className="editor-surface">
              <table className="data-table">
                <thead>
                  <tr>
                    {fields.map((name, i) => (
                      <th key={i}>{name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 500).map((row, i) => (
                    <tr key={i}>
                      {row.map((v, j) => (
                        <td key={j}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {!data.length
                ? "No matching rows."
                : data.length > 500
                  ? "Showing 500 rows. Download includes all results."
                  : null}
            </div>
          ) : (
            <textarea aria-label="Transformed output" readOnly className={TEXTAREA_CLS} value={result} />
          )}
        </SectionCard>
      </div>
      <PipeBar
        targets={
          json
            ? [
                { id: "json-formatter", label: "JSON Formatter" },
                { id: "json-to-schema", label: "JSON to schema" },
              ]
            : [
                { id: "csv-to-json", label: "CSV to JSON" },
                { id: "csv-analyzer", label: "Profile CSV" },
              ]
        }
        onPipe={onPipe}
        getPayload={() => ({ text: result })}
      />
    </div>
  );
}
