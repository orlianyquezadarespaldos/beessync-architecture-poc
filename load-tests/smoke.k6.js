// Autora: Orliany Quezada
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,
  duration: '30s',
};

export default function () {
  const loginPayload = JSON.stringify({
    email: 'demo@example.com',
    password: 'password123',
  });

  const params = { headers: { 'Content-Type': 'application/json' } };
  const login = http.post('http://localhost:3001/auth/login', loginPayload, params);
  check(login, { 'login responds': res => [200, 400, 401].includes(res.status) });

  const events = http.get('http://localhost:3004/events');
  check(events, { 'events responds': res => res.status === 200 });

  sleep(1);
}
