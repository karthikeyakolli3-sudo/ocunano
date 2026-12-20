import React from 'react'
import ReactDOM from 'react-dom/client'
import Router from './Router.tsx'
import { StoreProvider } from './lib/store.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StoreProvider>
      <Router />
    </StoreProvider>
  </React.StrictMode>,
)
