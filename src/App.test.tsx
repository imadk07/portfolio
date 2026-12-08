import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';
import { App } from './App';

it('renders the name as the only h1', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Imad');
});
