const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateContact({ name = '', email = '', message = '' } = {}) {
  const errors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address, like name@example.com.'
  if (!message.trim()) errors.message = 'Write a message.'
  else if (message.trim().length < 10) errors.message = 'Add a little more detail (at least 10 characters).'
  return errors
}
