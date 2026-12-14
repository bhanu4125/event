import test from 'node:test';
import assert from 'node:assert/strict';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import Notification from '../src/models/Notification.js';
import {
  claimIndividualSeatOrWaitlist,
  cancelIndividualRegistration,
} from '../src/services/registrationService.js';

test('claimIndividualSeatOrWaitlist rejects duplicate active registration', async () => {
  const origFindOne = Registration.findOne;
  Registration.findOne = async () => ({ status: 'waitlisted' });

  try {
    await assert.rejects(
      () => claimIndividualSeatOrWaitlist({ _id: 'e1' }, 'u1'),
      (err) => err.statusCode === 400 && err.message.includes('already on the waitlist')
    );
  } finally {
    Registration.findOne = origFindOne;
  }
});

test('claimIndividualSeatOrWaitlist reactivates cancelled registration when seat opens', async () => {
  const origRegFind = Registration.findOne;
  const origEventUpdate = Event.findOneAndUpdate;
  const origNotifCreate = Notification.create;

  let callCount = 0;
  let savedStatus = null;
  Registration.findOne = async () => {
    callCount += 1;
    if (callCount === 1) return null;
    return {
      _id: 'reg-cancelled',
      status: 'cancelled',
      save: async function save() {
        savedStatus = this.status;
        return this;
      },
    };
  };
  Event.findOneAndUpdate = async () => ({
    _id: 'e1',
    confirmedCount: 1,
    currentRegistrations: 1,
    maxCapacity: 5,
  });
  Notification.create = async () => ({});

  try {
    const res = await claimIndividualSeatOrWaitlist(
      { _id: 'e1', title: 'Workshop', venue: 'Hall A' },
      'u1'
    );
    assert.equal(res.status, 'confirmed');
    assert.equal(savedStatus, 'confirmed');
  } finally {
    Registration.findOne = origRegFind;
    Event.findOneAndUpdate = origEventUpdate;
    Notification.create = origNotifCreate;
  }
});

test('claimIndividualSeatOrWaitlist enrolls on waitlist when full and enabled', async () => {
  const origRegFind = Registration.findOne;
  const origEventUpdate = Event.findOneAndUpdate;
  const origRegCount = Registration.countDocuments;
  const origRegCreate = Registration.create;

  Registration.findOne = async () => null;
  Event.findOneAndUpdate = async () => null;
  let countCall = 0;
  Registration.countDocuments = async () => {
    countCall += 1;
    return countCall === 1 ? 1 : 2;
  };
  Registration.create = async (doc) => ({ _id: 'w1', createdAt: new Date(), ...doc });

  try {
    const res = await claimIndividualSeatOrWaitlist(
      { _id: 'e1', maxCapacity: 2, waitlistEnabled: true, waitlistCapacity: 5 },
      'u1'
    );
    assert.equal(res.status, 'waitlisted');
    assert.equal(res.waitlistPosition, 2);
  } finally {
    Registration.findOne = origRegFind;
    Event.findOneAndUpdate = origEventUpdate;
    Registration.countDocuments = origRegCount;
    Registration.create = origRegCreate;
  }
});

test('cancelIndividualRegistration throws 404 when no active registration exists', async () => {
  const origRegFind = Registration.findOne;
  Registration.findOne = async () => null;
  try {
    await assert.rejects(
      () => cancelIndividualRegistration({ _id: 'e1' }, 'u1'),
      (err) => err.statusCode === 404
    );
  } finally {
    Registration.findOne = origRegFind;
  }
});
