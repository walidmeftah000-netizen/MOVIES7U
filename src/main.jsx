import React from 'react'
import { Capacitor } from '@capacitor/core'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './style.css'
import './egydead-theme.css'

// Native Android API routing
if (Capacitor.isNativePlatform()) {
  const nativeFetch = window.fetch.bind(window)

  window.fetch = (input, init = {}) => {
    if (typeof input === 'string' &&
        (input.startsWith('/api/') || input === '/api')) {
      input = 'https://movies7u.live' + input
      init = { ...init, credentials: 'include' }
    }
    return nativeFetch(input, init)
  }
}

// MOVIES7U AdShield
// Blocks unsolicited popups while preserving normal user navigation.
;(function installAdShield() {
  if (window.__MOVIES7U_ADSHIELD__) return

  window.__MOVIES7U_ADSHIELD__ = true

  const originalOpen = window.open.bind(window)

  window.open = function (url, target, features) {
    const trustedTargets = ['_self', '_top', '_parent']

    // Allow normal same-page navigation.
    if (trustedTargets.includes(target)) {
      return originalOpen(url, target, features)
    }

    // Allow popups only during a direct user interaction.
    if (navigator.userActivation?.isActive) {
      return originalOpen(url, target, features)
    }

    console.info('[MOVIES7U AdShield] Blocked unsolicited popup')
    return null
  }

  // Future official MOVIES7U ad slots can use this marker:
  // data-movies7u-ad="official"
})()

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
