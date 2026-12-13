import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

describe('TokenLedger simplified UI flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the Overview dashboard with the three core cards and recent calculations', () => {
    render(<App />);
    expect(screen.getByText('Monthly Estimated Expenditure')).toBeInTheDocument();
    expect(screen.getByText('Average Cost per Request')).toBeInTheDocument();
    expect(screen.getByText('Selected Model')).toBeInTheDocument();
    expect(screen.getByText('Recent Saved Calculations')).toBeInTheDocument();
  });

  it('navigates across the 4 main sections + Settings and manages custom models', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });

    fireEvent.click(within(nav).getByText('Cost Calculator'));
    expect(screen.getByText('Workload & Model Configuration')).toBeInTheDocument();

    // Open Custom Model manager directly from Cost Calculator
    fireEvent.click(screen.getByRole('button', { name: /Manage Custom Models/i }));
    fireEvent.change(screen.getByLabelText('Provider Name *'), {
      target: { value: 'Groq' },
    });
    fireEvent.change(screen.getByLabelText('Display Name'), {
      target: { value: 'Llama 3.3 70B Versatile' },
    });
    fireEvent.change(screen.getByLabelText('Model Name / Identifier *'), {
      target: { value: 'llama-3.3-70b-versatile' },
    });
    fireEvent.change(screen.getByLabelText('Input Cost ($ / 1M tokens) *'), {
      target: { value: '0.59' },
    });
    fireEvent.change(screen.getByLabelText('Output Cost ($ / 1M tokens) *'), {
      target: { value: '0.79' },
    });
    fireEvent.change(screen.getByLabelText('Pricing Source URL *'), {
      target: { value: 'https://groq.com/pricing/' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Custom Model/i }));

    expect(screen.getByText('Llama 3.3 70B Versatile')).toBeInTheDocument();
    expect(window.localStorage.getItem('tokenledger:custom_models:v1')).toContain(
      'llama-3.3-70b-versatile',
    );
    fireEvent.click(screen.getByLabelText('Close custom model manager'));

    fireEvent.click(within(nav).getByText('Model Comparison'));
    expect(screen.getByText('Identical Workload Parameters')).toBeInTheDocument();

    fireEvent.click(within(nav).getByText('Usage Simulator'));
    expect(screen.getByText('Daily Expenditure')).toBeInTheDocument();
    expect(screen.getByText('Monthly Expenditure')).toBeInTheDocument();
    expect(screen.getByText('Annual Expenditure')).toBeInTheDocument();

    // Combined Settings + Custom Model Management + Pricing Audit
    fireEvent.click(within(nav).getByText('Settings & Pricing'));
    expect(screen.getByText(/Verified Built-In Pricing Audit/i)).toBeInTheDocument();
    expect(screen.getByText('Llama 3.3 70B Versatile')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Edit Llama 3.3 70B Versatile'));
    fireEvent.change(screen.getByLabelText('Output Cost ($ / 1M tokens) *'), {
      target: { value: '0.99' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(screen.getByText(/Out: \$0\.99/)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Delete Llama 3.3 70B Versatile'));
    expect(screen.getByText(/No custom models added yet/i)).toBeInTheDocument();
  });

  it('prevents negative token inputs in the Cost Calculator', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    fireEvent.click(within(nav).getByText('Cost Calculator'));

    const inputField = screen.getByLabelText(
      'Uncached Input Tokens / Request',
    ) as HTMLInputElement;
    fireEvent.change(inputField, { target: { value: '-250' } });

    expect(Number(inputField.value)).toBe(0);
    expect(screen.getByText(/Value cannot be less than 0/i)).toBeInTheDocument();
  });
});
