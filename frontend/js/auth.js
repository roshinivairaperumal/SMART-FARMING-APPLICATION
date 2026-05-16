// In your existing login success handler in js/auth.js
// Find where you handle login response and ADD this:

async function onLoginSuccess(userData) {
  // your existing code continues...

  // NEW — generate community token and store it
  try {
    const res = await fetch('/api/auth/community-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userData._id })
    });
    const data = await res.json();

    // store token — mobile app will read this
    localStorage.setItem('community_token', data.token);
    localStorage.setItem('user_data', JSON.stringify({
      name:     userData.name,
      phone:    userData.phone,
      email:    userData.email,
      district: userData.district,
      state:    userData.state,
      crops:    userData.crops,
      language: userData.language,
    }));
  } catch (e) {
    console.log('Community token error', e);
  }
}