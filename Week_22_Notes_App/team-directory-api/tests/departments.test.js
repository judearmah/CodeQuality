import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import { getToken } from './helpers.js'

describe('Departments API (TDD unique name rule)', () => {
  it('creates a department as admin on POST /departments (201)', async () => {
    const adminToken = await getToken()

    const res = await request(app)
      .post('/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Engineering', location: 'Floor 3' })

    expect(res.status).toBe(201)
    expect(res.body.name).toBe('Engineering')
    expect(res.body.location).toBe('Floor 3')
  })

  it('rejects duplicate department name on POST /departments (409)', async () => {
    const adminToken = await getToken()

    await request(app)
      .post('/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Engineering', location: 'Floor 3' })

    const res = await request(app)
      .post('/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'engineering', location: 'Floor 4' })

    expect(res.status).toBe(409)
    expect(res.body.error).toMatch(/already exists/i)
  })
})
