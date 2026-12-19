import React from "react";

export interface TableColumn<T> {
  key: string;
  label: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export interface ResponsiveTableProps<T> {
  caption: string;
  rows: T[];
  columns: TableColumn<T>[];
  rowKey: (row: T, index: number) => string;
  renderMobileCard: (row: T, index: number) => React.ReactNode;
}

/**
 * Menampilkan <table> semantik pada >= md dan kartu definisi (<dl>) pada layar HP (< md),
 * sehingga bebas horizontal overflow di 375px.
 */
export function ResponsiveTable<T>({
  caption,
  rows,
  columns,
  rowKey,
  renderMobileCard,
}: ResponsiveTableProps<T>) {
  return (
    <>
      {/* Desktop / Tablet */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border-2 border-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-navy text-white">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 font-display font-semibold text-sm tracking-wide ${
                    col.className ?? ""
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                className="border-t border-line odd:bg-surface even:bg-sky-soft/45"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-top text-ink-900 ${col.className ?? ""}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile (< md): kartu definisi ramah jempol */}
      <div className="md:hidden grid gap-3">
        {rows.map((row, idx) => (
          <article
            key={rowKey(row, idx)}
            className="rounded-2xl bg-surface border-2 border-line p-4 shadow-[var(--shadow-card)]"
          >
            {renderMobileCard(row, idx)}
          </article>
        ))}
      </div>
    </>
  );
}
