import request from 'supertest'
import app from '../app.js'

export async function getToken({
  email = 'admin@example.com',
  password = 'password123',
  role = 'admin',
} = {}) {
  await request(app).post('/auth/register').send({ email, password, role })
  const res = await request(app).post('/auth/login').send({ email, password })
  return res.body.token
}
