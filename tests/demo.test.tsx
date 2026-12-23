import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { createAppStore } from '../src/store';

function renderApp(initialEntries?: string[]) {
  const store = createAppStore();
  render(
    <Provider store={store}>
      <App initialEntries={initialEntries} />
    </Provider>,
  );
  return { store };
}

describe('Fleet Allocation interactive multi-route app', () => {
  it('renders single h1, both required disclaimers, and side-by-side strategies on /', () => {
    renderApp(['/']);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Logistics Fleet Allocation System');
    expect(
      screen.getByText(
        'Interactive client-side simulation using mock data (Redux state, no database). Not production data.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Illustrative example with invented data. Not production results.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /FIRST_FIT allocation result/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /VSO-BFD \+ Local Search allocation result/i }),
    ).toBeInTheDocument();
  });

  it('runs optimization and lets users switch presets on /', () => {
    renderApp(['/']);

    fireEvent.click(screen.getByText('Multi-Hub Constraints'));
    expect(screen.getAllByText('JKT Wingbox #1').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByText(/Run Optimization/i));
    expect(
      screen.getByText(/Deterministic optimization recomputed for the selected orders/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Clear Selection/i));
    expect(
      screen.getAllByText(/Select at least one order and keep a compatible vehicle active/i)
        .length,
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByText(/Select All/i));
    fireEvent.click(screen.getByLabelText('Reset Mock Data'));
    expect(screen.getAllByText('DO-101').length).toBeGreaterThanOrEqual(1);
  });

  it('supports adding, removing, and resetting orders on /deliveries', async () => {
    renderApp(['/deliveries']);

    fireEvent.click(screen.getByText('Multi-Hub Constraints'));
    expect(screen.getByText(/Mock Delivery Orders \(6\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Add Mock Order/i));
    const saveBtn = await screen.findByText('Save Order');
    fireEvent.click(saveBtn);
    expect(await screen.findByText(/Mock Delivery Orders \(7\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Remove order DO-201/i));
    const confirmYes = await screen.findByText('Yes');
    fireEvent.click(confirmYes);
    expect(await screen.findByText(/Mock Delivery Orders \(6\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Reset Mock Data'));
    expect(await screen.findByText(/Mock Delivery Orders \(8\)/i)).toBeInTheDocument();
  });
});
