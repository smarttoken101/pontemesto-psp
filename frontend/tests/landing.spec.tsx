import { render, screen } from '@testing-library/react';
import LandingPage from '../app/page';

describe('LandingPage', () => {
  it('renders quick links', () => {
    render(<LandingPage />);
    expect(screen.getByText(/Merchant Portal/i)).toBeInTheDocument();
    expect(screen.getByText(/PSP Operations Console/i)).toBeInTheDocument();
  });
});

