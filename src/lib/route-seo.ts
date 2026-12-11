import { tools } from '@/lib/tools-config';

export const SITE_URL = 'https://pdf.andresptr.site';

export interface RouteSeoData {
  title: string;
  description: string;
  canonicalUrl: string;
  noindex?: boolean;
}

const STATIC_ROUTE_SEO: Record<string, RouteSeoData> = {
  '/': {
    title: 'PDF Tools: Meja Kerja Dokumen PDF Akademik',
    description:
      'Meja kerja dokumen PDF online gratis untuk kebutuhan akademik. Gabungkan, pisahkan, kompres, konversi, amankan, dan ekstrak teks OCR PDF dengan mudah.',
    canonicalUrl: `${SITE_URL}/`,
  },
  '/about': {
    title: 'Tentang PDF Tools | Meja Kerja Dokumen PDF Akademik',
    description:
      'Mengenal PDF Tools: meja kerja dokumen digital gratis berbahasa Indonesia dengan penghapusan file otomatis untuk pelajar, dosen, dan peneliti.',
    canonicalUrl: `${SITE_URL}/about`,
  },
  '/faq': {
    title: 'FAQ | PDF Tools: Meja Kerja Dokumen PDF Akademik',
    description:
      'Pertanyaan yang sering diajukan seputar keamanan file sementara, batas ukuran unggahan, dukungan format dokumen, dan cara kerja PDF Tools.',
    canonicalUrl: `${SITE_URL}/faq`,
  },
  '/contact': {
    title: 'Hubungi Kami | PDF Tools: Meja Kerja Dokumen PDF Akademik',
    description:
      'Kirim pertanyaan teknis, laporan kendala format dokumen, atau saran fitur kepada pengelola PDF Tools.',
    canonicalUrl: `${SITE_URL}/contact`,
  },
};

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/';
  }
  const stripped = pathname.replace(/\/+$/, '');
  return stripped || '/';
}

/** Resolve SEO title, description, canonical URL, and robots directive for a route path. */
export function resolveRouteSeo(pathname: string): RouteSeoData {
  const normalized = normalizePathname(pathname);

  const staticMeta = STATIC_ROUTE_SEO[normalized];
  if (staticMeta) {
    return staticMeta;
  }

  if (normalized.startsWith('/tool/')) {
    const slug = normalized.slice('/tool/'.length);
    const tool = tools.find((item) => item.slug === slug);
    if (tool) {
      return {
        title: `${tool.title} Online Gratis | PDF Tools`,
        description: tool.description,
        canonicalUrl: `${SITE_URL}/tool/${tool.slug}`,
      };
    }

    return {
      title: 'Alat Tidak Ditemukan | PDF Tools',
      description: 'Alat dokumen PDF yang Anda cari tidak terdaftar dalam direktori PDF Tools.',
      canonicalUrl: `${SITE_URL}/`,
      noindex: true,
    };
  }

  return {
    title: 'Halaman Tidak Ditemukan | PDF Tools',
    description: 'Halaman yang Anda cari tidak tersedia di PDF Tools.',
    canonicalUrl: `${SITE_URL}/`,
    noindex: true,
  };
}
