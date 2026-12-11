import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import RouteSeo from '@/components/RouteSeo';
import { resolveRouteSeo, SITE_URL } from '@/lib/route-seo';
import { tools } from '@/lib/tools-config';

function NavControls() {
  const navigate = useNavigate();
  return (
    <div>
      <button type="button" onClick={() => navigate('/tool/nonexistent')}>
        Go Invalid
      </button>
      <button type="button" onClick={() => navigate('/')}>
        Go Home
      </button>
    </div>
  );
}

describe('resolveRouteSeo', () => {
  it('resolves canonical URLs and metadata for static and tool routes', () => {
    const home = resolveRouteSeo('/');
    expect(home.canonicalUrl).toBe(`${SITE_URL}/`);
    expect(home.noindex).toBeUndefined();

    const about = resolveRouteSeo('/about');
    expect(about.canonicalUrl).toBe(`${SITE_URL}/about`);
    expect(about.title).toContain('Tentang PDF Tools');

    const faq = resolveRouteSeo('/faq');
    expect(faq.canonicalUrl).toBe(`${SITE_URL}/faq`);

    const contact = resolveRouteSeo('/contact');
    expect(contact.canonicalUrl).toBe(`${SITE_URL}/contact`);

    const merge = resolveRouteSeo('/tool/merge-pdf');
    expect(merge.canonicalUrl).toBe(`${SITE_URL}/tool/merge-pdf`);
    expect(merge.title).toContain('Gabungkan PDF');
    expect(merge.noindex).toBeUndefined();

    const normalized = resolveRouteSeo('/tool/merge-pdf/');
    expect(normalized.canonicalUrl).toBe(`${SITE_URL}/tool/merge-pdf`);
  });

  it('marks unknown tools and 404 routes as noindex', () => {
    const missingTool = resolveRouteSeo('/tool/unknown-tool');
    expect(missingTool.noindex).toBe(true);
    expect(missingTool.canonicalUrl).toBe(`${SITE_URL}/`);

    const missingPage = resolveRouteSeo('/halaman-tidak-ada');
    expect(missingPage.noindex).toBe(true);
    expect(missingPage.canonicalUrl).toBe(`${SITE_URL}/`);
  });
});

describe('RouteSeo component', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.title = '';
  });

  it('updates head tags for tool routes and toggles noindex cleanly across navigation', () => {
    render(
      <MemoryRouter initialEntries={['/tool/ocr-pdf']}>
        <RouteSeo />
        <NavControls />
      </MemoryRouter>
    );

    expect(document.title).toContain('OCR PDF');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${SITE_URL}/tool/ocr-pdf`
    );
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toContain(
      'OCR'
    );
    expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(
      `${SITE_URL}/tool/ocr-pdf`
    );
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Go Invalid' }));
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go Home' }));
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${SITE_URL}/`
    );
  });
});

describe('public/sitemap.xml', () => {
  it('contains all 4 info pages and all 18 tool slugs from tools-config', () => {
    const xml = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

    expect(locs).toHaveLength(22);
    expect(locs).toContain(`${SITE_URL}/`);
    expect(locs).toContain(`${SITE_URL}/about`);
    expect(locs).toContain(`${SITE_URL}/faq`);
    expect(locs).toContain(`${SITE_URL}/contact`);
    for (const tool of tools) {
      expect(locs).toContain(`${SITE_URL}/tool/${tool.slug}`);
    }
  });
});
