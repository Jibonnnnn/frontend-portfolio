import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Contact from './Contact'
import { sendMessage } from '../../services/api'

vi.mock('../../services/api', () => ({ sendMessage: vi.fn() }))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Contact', () => {
  it('shows validation errors instead of sending an empty form', async () => {
    const user = userEvent.setup()
    render(<Contact />)

    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByText('Enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Enter your email address.')).toBeInTheDocument()
    expect(screen.getByText('Write a message.')).toBeInTheDocument()
    expect(sendMessage).not.toHaveBeenCalled()
  })

  it('rejects an invalid email address', async () => {
    const user = userEvent.setup()
    render(<Contact />)

    await user.type(screen.getByLabelText('Name'), 'Jibon')
    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.type(screen.getByLabelText('Message'), 'A message that is long enough.')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByText(/valid email address/i)).toBeInTheDocument()
    expect(sendMessage).not.toHaveBeenCalled()
  })

  it('sends a trimmed message and shows the success state', async () => {
    sendMessage.mockResolvedValue({ id: 1 })
    const user = userEvent.setup()
    render(<Contact />)

    await user.type(screen.getByLabelText('Name'), '  Jibon  ')
    await user.type(screen.getByLabelText('Email'), '  jibon@example.com  ')
    await user.type(screen.getByLabelText('Message'), '  Hello, I would like to work together.  ')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    await waitFor(() =>
      expect(sendMessage).toHaveBeenCalledWith({
        name: 'Jibon',
        email: 'jibon@example.com',
        message: 'Hello, I would like to work together.',
      }),
    )
    expect(await screen.findByText('Message sent')).toBeInTheDocument()
    expect(screen.getByText(/Thanks, Jibon/)).toBeInTheDocument()
  })

  it('shows the server error and keeps the form available', async () => {
    sendMessage.mockRejectedValue(new Error('Server is down'))
    const user = userEvent.setup()
    render(<Contact />)

    await user.type(screen.getByLabelText('Name'), 'Jibon')
    await user.type(screen.getByLabelText('Email'), 'jibon@example.com')
    await user.type(screen.getByLabelText('Message'), 'A message that is long enough.')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Server is down')
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument()
  })
})
