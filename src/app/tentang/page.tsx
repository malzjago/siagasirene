import React from "react";
import type { Metadata } from "next";
import { ASSETS_CREDITS, LEGAL_REFERENCES, type AssetCredit, type LegalReference } from "@/lib/data";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { ResetDataButton } from "@/features/tentang/ResetDataButton";

export const metadata: Metadata = {
  title: "Tentang, Lisensi Aset & Kebijakan Privasi",
  description:
    "Daftar lengkap seluruh aset, pembuat, sumber URL, lisensi terbuka (CC0, MIT, ISC, OFL, Embed Resmi), rujukan hukum UU No. 22 Tahun 2009, dan kebijakan privasi ramah anak.",
};

function licenseBadgeVariant(tag: AssetCredit["licenseTag"]) {
  if (tag === "CC0") return "success" as const;
  if (tag === "MIT" || tag === "ISC" || tag === "W3C") return "navy" as const;
  if (tag === "YouTube") return "retry" as const;
  return "sun" as const;
}

function renderSourceLink(source: string) {
  if (source.startsWith("http")) {
    return (
      <a
        href={source}
        target="_blank"
        rel="noopener noreferrer"
        className="text-link font-bold hover:underline break-all"
      >
        {source}
      </a>
    );
  }
  return <span className="font-medium break-words">{source}</span>;
}

export default function TentangPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        badge="ℹ️ Transparansi Lisensi, Rujukan & Privasi Anak"
        title="Tentang Proyek & Daftar Sumber"
      />

      {/* Judul Resmi Proyek */}
      <Card className="p-5 sm:p-6 bg-sky-soft border-navy/20">
        <p className="text-xs font-extrabold uppercase tracking-wide text-navy mb-1">
          Judul Resmi Proyek
        </p>
        <p className="font-display text-lg sm:text-xl font-bold text-ink-900 leading-snug">
          &ldquo;Pengembangan Game Edukasi Interaktif Pengenalan Kendaraan Prioritas dan Etika Berlalu Lintas bagi Anak Usia Sekolah Dasar Berbasis Web&rdquo;
        </p>
      </Card>

      {/* Kebijakan Privasi Ramah Anak */}
      <section className="privacy-box rounded-[var(--radius-card)] bg-success-soft/60 border-2 border-success p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-success-ink">
            🛡️ Kebijakan Privasi Ramah Anak
          </h2>
          <ResetDataButton />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            {
              emoji: "🙅",
              kid: "Tanpa akun dan tanpa login",
              tech: "Tidak meminta nama, email, nomor telepon, lokasi, atau data pribadi anak apa pun.",
            },
            {
              emoji: "🚫",
              kid: "Tanpa iklan & tanpa pelacak pihak ketiga",
              tech: "Seluruh logika game, audio, dan kuis berjalan lokal di browser tanpa analytics.",
            },
            {
              emoji: "📱",
              kid: "Skor hanya tersimpan di perangkatmu",
              tech: "Data lokal disimpan di localStorage browser pengguna dan dapat dihapus kapan saja.",
            },
            {
              emoji: "🔒",
              kid: "Video hemat privasi",
              tech: "Embed resmi YouTube memakai youtube-nocookie.com dan baru dimuat saat tombol Putar diklik.",
            },
          ].map((p) => (
            <div key={p.kid} className="rounded-2xl bg-surface border border-success/30 p-4 flex gap-3 items-start">
              <span className="text-3xl shrink-0" aria-hidden="true">
                {p.emoji}
              </span>
              <div>
                <p className="font-display font-bold text-ink-900">{p.kid}</p>
                <p className="text-sm text-ink-700 font-medium">{p.tech}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tabel Aset & Lisensi (Responsif: tabel di >= md, kartu definisi < md) */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy">
            📦 Daftar Seluruh Aset, Pembuat, Sumber &amp; Lisensi
          </h2>
          <p className="text-sm sm:text-base text-ink-700 font-medium mt-1">
            Seluruh aset 3D, audio, grafis, font, library, dan video embed memakai lisensi terbuka (CC0, MIT, ISC, SIL OFL 1.1) atau embed resmi yang diizinkan pemilik kanal.
          </p>
        </div>

        <ResponsiveTable<AssetCredit>
          caption="Daftar aset, pembuat, sumber URL, lisensi, dan catatan perubahan"
          rows={ASSETS_CREDITS}
          rowKey={(r) => `${r.category}-${r.title}`}
          columns={[
            {
              key: "category",
              label: "Kategori",
              render: (r) => <span className="font-bold text-navy whitespace-nowrap">{r.category}</span>,
            },
            { key: "title", label: "Judul Aset", render: (r) => r.title },
            { key: "creator", label: "Pembuat", render: (r) => r.creator },
            { key: "source", label: "Sumber (URL / Berkas)", render: (r) => renderSourceLink(r.source) },
            {
              key: "license",
              label: "Lisensi",
              render: (r) => (
                <Badge variant={licenseBadgeVariant(r.licenseTag)} className="text-xs whitespace-nowrap">
                  {r.licenseTag}
                </Badge>
              ),
            },
            { key: "notes", label: "Catatan", render: (r) => r.notes },
          ]}
          renderMobileCard={(r) => (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="neutral" className="text-xs">
                  {r.category}
                </Badge>
                <Badge variant={licenseBadgeVariant(r.licenseTag)} className="text-xs">
                  {r.license}
                </Badge>
              </div>
              <h3 className="font-display font-bold text-base text-ink-900 leading-snug">
                {r.title}
              </h3>
              <dl className="grid gap-1.5 text-sm">
                <div>
                  <dt className="text-xs font-extrabold uppercase text-ink-700">Pembuat</dt>
                  <dd className="text-ink-900">{r.creator}</dd>
                </div>
                <div>
                  <dt className="text-xs font-extrabold uppercase text-ink-700">Sumber</dt>
                  <dd>{renderSourceLink(r.source)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-extrabold uppercase text-ink-700">Catatan</dt>
                  <dd className="text-ink-700">{r.notes}</dd>
                </div>
              </dl>
            </div>
          )}
        />
      </Card>

      {/* Tabel Rujukan Hukum */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-navy">
          ⚖️ Daftar Rujukan Hukum &amp; Materi Edukasi
        </h2>

        <ResponsiveTable<LegalReference>
          caption="Daftar rujukan hukum resmi Undang-Undang Nomor 22 Tahun 2009"
          rows={LEGAL_REFERENCES}
          rowKey={(r) => r.ref}
          columns={[
            { key: "ref", label: "Rujukan", render: (r) => <strong className="text-navy">{r.ref}</strong> },
            { key: "topic", label: "Pasal / Topik yang Digunakan", render: (r) => r.topic },
            {
              key: "source",
              label: "Sumber Resmi",
              render: (r) => (
                <a
                  href={r.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link font-bold hover:underline break-all"
                >
                  {r.source} ↗
                </a>
              ),
            },
          ]}
          renderMobileCard={(r) => (
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base text-navy leading-snug">{r.ref}</h3>
              <p className="text-sm text-ink-700 leading-relaxed">{r.topic}</p>
              <a
                href={r.source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-bold text-link hover:underline break-all"
              >
                {r.source} ↗
              </a>
            </div>
          )}
        />
      </Card>
    </div>
  );
}
