import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Hero, MainSections } from '@/components/home';

const push = vi.fn();
vi.mock('next/navigation', async (original) => ({
  ...(await original<object>()),
  useRouter: () => ({ push }),
}));

// jsdom has neither WebGL nor these browser APIs, so this also covers the plain fallback.
beforeAll(() => {
  const observer = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  vi.stubGlobal('IntersectionObserver', observer);
  vi.stubGlobal('ResizeObserver', observer);
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
});

describe('homepage', () => {
  it('names the page in one piece although the letters are split up', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { level: 1, name: 'My name is Benjamin Grauer' })).toBeInTheDocument();
  });

  it('lets visitors pause the animation', () => {
    render(<Hero />);
    expect(screen.getByRole('button', { name: 'Pause animations' })).toBeInTheDocument();
  });

  it('links to every section', () => {
    render(<MainSections />);
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(links).toEqual(['/working-life', '/personal-life', '/portfolio']);
  });

  it('opens a section shortly after the click', async () => {
    render(<MainSections />);
    fireEvent.click(screen.getByRole('link', { name: /portfolio/i }), { detail: 1 });
    await waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith('/portfolio'));
  });

  it('leaves opening in a new tab to the browser', () => {
    render(<MainSections />);
    const link = screen.getByRole('link', { name: /portfolio/i });
    let taken: boolean | undefined;
    document.addEventListener(
      'click',
      (event) => {
        taken = event.defaultPrevented;
        event.preventDefault(); // jsdom cannot navigate
      },
      { once: true }
    );
    fireEvent.click(link, { metaKey: true });
    expect(taken).toBe(false);
  });
});
