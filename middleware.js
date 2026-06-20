// middleware.js
export const config = {
  // Run middleware for all routes except static assets, favicon, etc.
  matcher: ['/((?!_next|static|favicon.ico|.*\\..*).*)', '/'],
};

export function middleware(req) {
  const authorization = req.headers.get('authorization');

  const expectedUser = process.env.BASIC_AUTH_USER;
  const expectedPassword = process.env.BASIC_AUTH_PASSWORD;

  // If no credentials are set in environment variables, bypass middleware
  if (!expectedUser || !expectedPassword) {
    return new Response('Next', {
      headers: { 'x-middleware-next': '1' }
    });
  }

  if (authorization) {
    try {
      const authValue = authorization.split(' ')[1];
      const [user, pwd] = atob(authValue).split(':');

      if (user === expectedUser && pwd === expectedPassword) {
        return new Response('Next', {
          headers: { 'x-middleware-next': '1' }
        });
      }
    } catch (e) {
      // Invalid authorization format
    }
  }

  // Request credentials from the browser
  return new Response('Authorization Required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Invoice Maker"',
    },
  });
}
