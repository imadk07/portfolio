import { act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountApp } from './mount';

afterEach(() => vi.restoreAllMocks());

describe('mountApp', () => {
  it('renders into an empty root without a hydration error', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const root = document.createElement('div');
    await act(async () => mountApp(root, <p>fresh</p>));
    expect(root.textContent).toBe('fresh');
    expect(errors).not.toHaveBeenCalled();
  });

  it('hydrates a root that already has markup and keeps its nodes', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const root = document.createElement('div');
    root.innerHTML = '<p>prerendered</p>';
    const node = root.firstChild;
    await act(async () => mountApp(root, <p>prerendered</p>));
    expect(root.firstChild).toBe(node);
    expect(errors).not.toHaveBeenCalled();
  });
});
