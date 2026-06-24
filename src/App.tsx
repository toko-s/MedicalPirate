import { useState, useEffect } from 'react'
import type {Session} from '@supabase/supabase-js'
import { supabase } from './lib/supabaseClient'
import AuthComponent from './components/Auth'
import QuestionList from './components/QuestionList'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])


  if (!session) {
    return <AuthComponent />
  }

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <button
            type="button"
            className="counter"
            onClick={() => supabase.auth.signOut()}
          >
            Sign Out
          </button>
        </div>
      </section>

      <QuestionList />

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
