import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import { getToken } from './helpers.js'

describe('People API', () => {
  it('lists people on GET /people (200)', async () => {
    const token = await getToken()

    const res = await request(app)
      .get('/people')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.people).toEqual([])
    expect(res.body.total).toBe(0)
  })

  it('adds a person as admin on POST /people (201)', async () => {
    const adminToken = await getToken()

    const res = await request(app)
      .post('/people')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Ada Lovelace',
        role: 'Engineer',
        email: 'ada@example.com',
      })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('_id')
    expect(res.body.name).toBe('Ada Lovelace')
    expect(res.body.role).toBe('Engineer')
    expect(res.body.email).toBe('ada@example.com')
  })

  it('rejects POST /people with missing required fields (400)', async () => {
    const adminToken = await getToken()

    const res = await request(app)
      .post('/people')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Ada Lovelace' })

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/required/i)
  })

  it('rejects DELETE /people/:id for non-admin member (403)', async () => {
    const adminToken = await getToken({
      email: 'admin@example.com',
      role: 'admin',
    })
    const memberToken = await getToken({
      email: 'member@example.com',
      role: 'member',
    })

    const created = await request(app)
      .post('/people')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Grace Hopper', role: 'Architect' })

    const res = await request(app)
      .delete(`/people/${created.body._id}`)
      .set('Authorization', `Bearer ${memberToken}`)

    expect(res.status).toBe(403)
    expect(res.body.error).toMatch(/admin/i)
  })

  it('returns 404 for an invalid person id on GET /people/:id', async () => {
    const token = await getToken()

    const res = await request(app)
      .get('/people/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/not found/i)
  })

  it('rejects duplicate email when adding a person (409)', async () => {
    const adminToken = await getToken()

    await request(app)
      .post('/people')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Ada Lovelace',
        role: 'Engineer',
        email: 'ada@example.com',
      })

    const res = await request(app)
      .post('/people')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Ada Two', role: 'Designer', email: 'ada@example.com' })

    expect(res.status).toBe(409)
    expect(res.body.error).toMatch(/already exists/i)
  })

  it('rejects unauthenticated requests to GET /people (401)', async () => {
    const res = await request(app).get('/people')

    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/authentication required/i)
  })

  it('allows admin to delete a person on DELETE /people/:id (204)', async () => {
    const adminToken = await getToken()

    const created = await request(app)
      .post('/people')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Alan Turing', role: 'Researcher' })

    const res = await request(app)
      .delete(`/people/${created.body._id}`)
      .set('Authorization', `Bearer ${adminToken}`)

    expect(res.status).toBe(204)
  })
})
