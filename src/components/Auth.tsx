import {Auth} from '@supabase/auth-ui-react'
import {ThemeSupa} from '@supabase/auth-ui-shared'
import {supabase} from '../lib/supabaseClient'

const AuthComponent = () => {
  return (
    <div className="auth-container">
      <div className="auth-box">
        <Auth
          supabaseClient={supabase}
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  inputText: '#ffffff',
                  inputPlaceholder: '#9ca3af',
                  inputLabelText: '#f3f4f6',
                },
              },
            },
          }}
          providers={[]}
          view={"sign_in"}
        />
      </div>
    </div>
  )
}

export default AuthComponent
