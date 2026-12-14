import test from 'node:test';
import assert from 'node:assert/strict';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import { getAdminAnalytics } from '../src/controllers/eventController.js';

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test('getAdminAnalytics computes utilization rate and registration breakdown', async () => {
  const origEventFind = Event.find;
  const origRegAgg = Registration.aggregate;

  Event.find = () => ({
    select: () => ({
      lean: async () => [
        { category: 'Workshop', status: 'published', maxCapacity: 100, confirmedCount: 50 },
        { category: 'Hackathon', status: 'draft', maxCapacity: 200, confirmedCount: 0 },
      ],
    }),
  });
  Registration.aggregate = async () => [
    { _id: 'confirmed', count: 50 },
    { _id: 'waitlisted', count: 12 },
  ];

  try {
    const res = createMockRes();
    await getAdminAnalytics({}, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.totalEvents, 2);
    assert.equal(res.body.data.publishedEvents, 1);
    assert.equal(res.body.data.utilizationRate, 50);
    assert.equal(res.body.data.waitlistedRegistrations, 12);
  } finally {
    Event.find = origEventFind;
    Registration.aggregate = origRegAgg;
  }
});

