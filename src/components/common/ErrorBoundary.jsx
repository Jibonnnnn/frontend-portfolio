import { Component } from 'react'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Route failed to render', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="container page-section">
        <EmptyState
          icon="alert"
          tone="error"
          titleAs="h1"
          title="Something went wrong"
          action={
            <div className="error-actions">
              <Button onClick={() => window.location.reload()}>Reload page</Button>
              <Button to="/" variant="secondary">
                Go home
              </Button>
            </div>
          }
        >
          This page could not be loaded. Reloading usually fixes a stale deploy.
        </EmptyState>
      </div>
    )
  }
}
