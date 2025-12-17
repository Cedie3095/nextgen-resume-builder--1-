import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import App from '../App'

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock the components
jest.mock('../components/LandingPage', () => ({
  __esModule: true,
  default: ({ onStart }: { onStart: () => void }) => (
    <div data-testid="landing-page">
      <button onClick={onStart}>Start Building</button>
    </div>
  ),
}))

jest.mock('../components/Paywall', () => ({
  __esModule: true,
  default: ({ onCancel, onSuccess }: { onCancel: () => void; onSuccess: () => void }) => (
    <div data-testid="paywall">
      <button onClick={onCancel}>Cancel</button>
      <button onClick={onSuccess}>Pay Now</button>
    </div>
  ),
}))

jest.mock('../components/Builder', () => ({
  __esModule: true,
  default: ({ onBack }: { onBack: () => void }) => (
    <div data-testid="builder">
      <button onClick={onBack}>Back</button>
    </div>
  ),
}))

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>)
}

describe('App Component', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear()
    localStorageMock.setItem.mockClear()
  })

  test('renders landing page by default', () => {
    localStorageMock.getItem.mockReturnValue(null)
    renderWithRouter(<App />)
    
    expect(screen.getByTestId('landing-page')).toBeInTheDocument()
    expect(screen.queryByTestId('paywall')).not.toBeInTheDocument()
    expect(screen.queryByTestId('builder')).not.toBeInTheDocument()
  })

  test('shows paywall when trying to access builder without payment', async () => {
    localStorageMock.getItem.mockReturnValue(null)
    renderWithRouter(<App />)
    
    const startButton = screen.getByText('Start Building')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('paywall')).toBeInTheDocument()
    })
  })

  test('shows builder when user has paid', async () => {
    localStorageMock.getItem.mockReturnValue('true')
    renderWithRouter(<App />)
    
    const startButton = screen.getByText('Start Building')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('builder')).toBeInTheDocument()
    })
  })

  test('handles payment success', async () => {
    localStorageMock.getItem.mockReturnValue(null)
    renderWithRouter(<App />)
    
    // Navigate to paywall
    const startButton = screen.getByText('Start Building')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('paywall')).toBeInTheDocument()
    })
    
    // Complete payment
    const payButton = screen.getByText('Pay Now')
    fireEvent.click(payButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('builder')).toBeInTheDocument()
    })
    
    expect(localStorageMock.setItem).toHaveBeenCalledWith('user_has_paid', 'true')
  })

  test('handles paywall cancellation', async () => {
    localStorageMock.getItem.mockReturnValue(null)
    renderWithRouter(<App />)
    
    // Navigate to paywall
    const startButton = screen.getByText('Start Building')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('paywall')).toBeInTheDocument()
    })
    
    // Cancel payment
    const cancelButton = screen.getByText('Cancel')
    fireEvent.click(cancelButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('landing-page')).toBeInTheDocument()
    })
  })

  test('handles builder back navigation', async () => {
    localStorageMock.getItem.mockReturnValue('true')
    renderWithRouter(<App />)
    
    // Navigate to builder
    const startButton = screen.getByText('Start Building')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('builder')).toBeInTheDocument()
    })
    
    // Go back
    const backButton = screen.getByText('Back')
    fireEvent.click(backButton)
    
    await waitFor(() => {
      expect(screen.getByTestId('landing-page')).toBeInTheDocument()
    })
  })
})
