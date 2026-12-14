import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreEventForUser, rankRecommendedEvents } from '../src/services/recommendationService.js';

test('scoreEventForUser scores matching interests, open registration, seats, and department', () => {
  const now = new Date('2027-04-01T12:00:00Z');
  const user = {
    interests: ['Artificial Intelligence'],
    department: 'Computer Science',
  };
  const event = {
    title: 'Artificial Intelligence Bootcamp',
    shortDescription: 'Deep learning hands-on',
    category: 'Workshop',
    registrationStartDate: '2027-03-25T00:00:00Z',
    registrationDeadline: '2027-04-05T00:00:00Z',
    eventDate: '2027-04-08T10:00:00Z',
    confirmedCount: 5,
    maxCapacity: 20,
    departmentRestrictions: ['Computer Science'],
  };

  const scored = scoreEventForUser(event, user, now);
  assert.equal(scored.recommendationScore, 100);
  assert.equal(scored.matchReasons.length, 5);
});

test('rankRecommendedEvents sorts descending by score and respects limit', () => {
  const now = new Date('2027-04-01T12:00:00Z');
  const user = { interests: ['Robotics'], department: 'Mechanical' };
  const events = [
    {
      title: 'General Mixer',
      shortDescription: 'Meetup',
      category: 'Other',
      registrationStartDate: '2027-05-01T00:00:00Z',
      registrationDeadline: '2027-05-02T00:00:00Z',
      eventDate: '2027-05-10T00:00:00Z',
      confirmedCount: 10,
      maxCapacity: 10,
      departmentRestrictions: ['All Departments'],
    },
    {
      title: 'Robotics Expo',
      shortDescription: 'Autonomous bots',
      category: 'Robotics',
      registrationStartDate: '2027-03-20T00:00:00Z',
      registrationDeadline: '2027-04-05T00:00:00Z',
      eventDate: '2027-04-06T00:00:00Z',
      confirmedCount: 2,
      maxCapacity: 20,
      departmentRestrictions: ['All Departments'],
    },
  ];

  const ranked = rankRecommendedEvents(events, user, 1, now);
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].title, 'Robotics Expo');
});

