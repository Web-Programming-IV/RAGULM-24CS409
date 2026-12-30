/**
 * Verify a deployed (or local) CarePulse backend /api/health endpoint.
 * Usage: node scripts/verify-deployment.mjs https://carepulse-api.onrender.com
 */

const baseUrl = (process.argv[2] || 'http://localhost:5000').replace(/\/$/, '');
const healthUrl = `${baseUrl}/api/health`;

try {
  const res = await fetch(healthUrl);
  const data = await res.json();
  console.log('HTTP Status:', res.status);
  console.log('Response JSON:', JSON.stringify(data, null, 2));

  if (res.status !== 200 || data.status !== 'OK') {
    process.exitCode = 1;
  }
} catch (error) {
  console.error(`Failed to reach ${healthUrl}:`, error.message);
  process.exitCode = 1;
}
