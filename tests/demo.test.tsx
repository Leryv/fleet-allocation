import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { createAppStore } from '../src/store';

function renderApp() {
  const store = createAppStore();
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
  return { store };
}

describe('Project 03 interactive app', () => {
  it('renders single h1, both required disclaimers, and side-by-side strategies', () => {
    renderApp();
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Logistics Fleet Allocation System');
    expect(
      screen.getByText(
        'Interactive client-side simulation using mock data (Redux state, no database). Not production data.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('Illustrative example with invented data. Not production results.').length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('region', { name: /FIRST_FIT allocation result/i })).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /VSO-BFD \+ Local Search allocation result/i }),
    ).toBeInTheDocument();
  });

  it('switches presets, adds an order, removes an order, and resets mock data', async () => {
    const user = userEvent.setup();
    renderApp();

    // Switch preset
    await user.click(screen.getByRole('button', { name: 'Multi-Hub Constraints' }));
    expect(screen.getByRole('heading', { name: /Mock Delivery Orders \(6\)/i })).toBeInTheDocument();

    // Open Add Mock Order form and add one order
    await user.click(screen.getByRole('button', { name: /Add Mock Order/i }));
    await user.click(screen.getByRole('button', { name: 'Save Order' }));
    expect(screen.getByRole('heading', { name: /Mock Delivery Orders \(7\)/i })).toBeInTheDocument();

    // Remove the first order row
    await user.click(screen.getByRole('button', { name: /Remove order DO-201/i }));
    expect(screen.getByRole('heading', { name: /Mock Delivery Orders \(6\)/i })).toBeInTheDocument();

    // Reset restores mixed-bottleneck default preset (8 orders)
    await user.click(screen.getByRole('button', { name: 'Reset Mock Data' }));
    expect(screen.getByRole('heading', { name: /Mock Delivery Orders \(8\)/i })).toBeInTheDocument();
  });
});
