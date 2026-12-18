import { useState } from 'react'

const initialSignupForm = {
  name: '',
  email: '',
  password: '',
}

const initialSigninForm = {
  email: '',
  password: '',
}

function LoginPage() {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [signupForm, setSignupForm] = useState(initialSignupForm)
  const [signinForm, setSigninForm] = useState(initialSigninForm)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const switchMode = (nextMode) => {
    if (nextMode === mode) return
    setMode(nextMode)
    setStatus({ type: '', message: '' })
  }

  const handleSignupChange = (event) => {
    const { name, value } = event.target
    setSignupForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSigninChange = (event) => {
    const { name, value } = event.target
    setSigninForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSignupSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setStatus({ type: '', message: '' })

    try {
      const response = await fetch('http://localhost:3002/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signupForm),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Signup failed')
      }

      setStatus({
        type: 'success',
        message: `Account created for ${data.user.name}!`,
      })
      setSignupForm(initialSignupForm)
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Something went wrong. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSigninSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setStatus({ type: '', message: '' })

    try {
      const response = await fetch('http://localhost:3002/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signinForm),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Sign in failed')
      }

      setStatus({
        type: 'success',
        message: data.user?.name ? `Welcome back, ${data.user.name}!` : 'Signed in successfully!',
      })
      setCurrentUser(data.user)
      setSigninForm(initialSigninForm)
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Something went wrong. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = () => {
    setCurrentUser(null)
    setStatus({ type: '', message: '' })
  }

  const isSignin = mode === 'signin'

  const inputStyle = {
    width: '100%',
    padding: '13px 14px',
    borderRadius: '12px',
    border: '1px solid #d7c9b4',
    background: '#fffdfb',
    fontSize: '1rem',
    outline: 'none',
  }

  const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 700 }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        background: 'linear-gradient(135deg, #f7f2eb 0%, #efe5d6 100%)',
        color: '#1b1b1b',
        fontFamily: 'Georgia, serif',
      }}
    >
      <section
        style={{
          width: '100%',
          maxWidth: '520px',
          background: 'rgba(255,255,255,0.82)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(122, 92, 61, 0.15)',
          borderRadius: '22px',
          padding: '36px 30px',
          boxShadow: '0 20px 45px rgba(69, 52, 38, 0.12)',
        }}
      >
        {currentUser ? (
          <div>
            <p
              style={{
                margin: '0 0 12px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: '#7a5c3d',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
            >
              Signed in
            </p>
            <h2 style={{ margin: '0 0 10px', fontSize: '2.2rem', lineHeight: 1.1 }}>
              Welcome back, {currentUser.name}
            </h2>
            <p style={{ margin: '0 0 28px', color: '#5d5249', fontSize: '1rem' }}>
              Here's what we have on file for you.
            </p>

            <div
              style={{
                display: 'grid',
                gap: '14px',
                padding: '20px',
                borderRadius: '14px',
                background: '#fffdfb',
                border: '1px solid #d7c9b4',
                marginBottom: '20px',
              }}
            >
              <div>
                <p style={{ margin: '0 0 4px', fontSize: '0.78rem', color: '#7a5c3d', fontWeight: 700 }}>ID</p>
                <p style={{ margin: 0, fontSize: '1rem' }}>{currentUser.id}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 4px', fontSize: '0.78rem', color: '#7a5c3d', fontWeight: 700 }}>Name</p>
                <p style={{ margin: 0, fontSize: '1rem' }}>{currentUser.name}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 4px', fontSize: '0.78rem', color: '#7a5c3d', fontWeight: 700 }}>Email</p>
                <p style={{ margin: 0, fontSize: '1rem' }}>{currentUser.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: '1px solid #1d1d1d',
                borderRadius: '12px',
                background: 'transparent',
                color: '#1d1d1d',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Sign out
            </button>
          </div>
        ) : (
          <>
        {/* Mode toggle */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '6px',
            padding: '5px',
            borderRadius: '14px',
            background: '#efe5d6',
            marginBottom: '26px',
          }}
        >
          <button
            type="button"
            onClick={() => switchMode('signin')}
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'Georgia, serif',
              fontSize: '0.95rem',
              fontWeight: 700,
              background: isSignin ? '#1d1d1d' : 'transparent',
              color: isSignin ? '#fff' : '#5d5249',
              transition: 'all 0.2s ease',
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'Georgia, serif',
              fontSize: '0.95rem',
              fontWeight: 700,
              background: !isSignin ? '#1d1d1d' : 'transparent',
              color: !isSignin ? '#fff' : '#5d5249',
              transition: 'all 0.2s ease',
            }}
          >
            Create account
          </button>
        </div>

        <p
          style={{
            margin: '0 0 12px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: '#7a5c3d',
            fontSize: '0.72rem',
            fontWeight: 700,
          }}
        >
          {isSignin ? 'Welcome back' : 'Welcome'}
        </p>
        <h2 style={{ margin: '0 0 10px', fontSize: '2.2rem', lineHeight: 1.1 }}>
          {isSignin ? 'Sign in to your account' : 'Create account'}
        </h2>
        <p style={{ margin: '0 0 28px', color: '#5d5249', fontSize: '1rem' }}>
          {isSignin
            ? 'Pick up where you left off in our reading community.'
            : 'Join our reading community and start discovering your next favorite book.'}
        </p>

        {isSignin ? (
          <form onSubmit={handleSigninSubmit} style={{ display: 'grid', gap: '18px' }}>
            <div>
              <label htmlFor="signin-email" style={labelStyle}>
                Email address
              </label>
              <input
                id="signin-email"
                name="email"
                type="email"
                value={signinForm.email}
                onChange={handleSigninChange}
                placeholder="Enter your email"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="signin-password" style={labelStyle}>
                Password
              </label>
              <input
                id="signin-password"
                name="password"
                type="password"
                value={signinForm.password}
                onChange={handleSigninChange}
                placeholder="Enter your password"
                required
                minLength={6}
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '10px',
                width: '100%',
                padding: '14px 16px',
                border: 'none',
                borderRadius: '12px',
                background: '#1d1d1d',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.8 : 1,
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} style={{ display: 'grid', gap: '18px' }}>
            <div>
              <label htmlFor="signup-name" style={labelStyle}>
                Full name
              </label>
              <input
                id="signup-name"
                name="name"
                type="text"
                value={signupForm.name}
                onChange={handleSignupChange}
                placeholder="Enter your full name"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="signup-email" style={labelStyle}>
                Email address
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                value={signupForm.email}
                onChange={handleSignupChange}
                placeholder="Enter your email"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="signup-password" style={labelStyle}>
                Password
              </label>
              <input
                id="signup-password"
                name="password"
                type="password"
                value={signupForm.password}
                onChange={handleSignupChange}
                placeholder="Create a password"
                required
                minLength={6}
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '10px',
                width: '100%',
                padding: '14px 16px',
                border: 'none',
                borderRadius: '12px',
                background: '#1d1d1d',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.8 : 1,
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? 'Signing up...' : 'Sign up'}
            </button>
          </form>
        )}

        {status.message && (
          <p
            style={{
              marginTop: '22px',
              padding: '12px 14px',
              borderRadius: '10px',
              background: status.type === 'success' ? '#ebf9ee' : '#fdecec',
              color: status.type === 'success' ? '#166534' : '#b91c1c',
              fontWeight: 700,
              border: `1px solid ${status.type === 'success' ? '#a7f0b9' : '#f3b4b4'}`,
            }}
          >
            {status.message}
          </p>
        )}
          </>
        )}
      </section>
    </main>
  )
}

export default LoginPage