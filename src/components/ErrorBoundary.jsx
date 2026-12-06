import { Component } from 'react'
import Illustration from './Illustration.jsx'

// Un écran plante : on l'explique et on propose de recharger, au lieu d'une
// page blanche. L'erreur détaillée reste dans la console.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('Plantage de l’interface :', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="crash" role="alert">
        <Illustration kind="crash" />
        <p className="crash-title">Oups, quelque chose a planté</p>
        <p className="crash-hint">Vos visites sont enregistrées sur cet appareil.</p>
        <button type="button" className="button-primary" onClick={() => window.location.reload()}>
          Recharger
        </button>
      </div>
    )
  }
}
