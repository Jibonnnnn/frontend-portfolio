import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found', { noindex: true })
  return (
    <div className="container page-section">
      <EmptyState
        icon="alert"
        titleAs="h1"
        title="Page not found"
        action={
          <Button to="/" variant="secondary" size="sm">
            Back to home
          </Button>
        }
      >
        That address doesn’t exist on this site.
      </EmptyState>
    </div>
  )
}
