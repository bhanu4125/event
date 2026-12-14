import test from 'node:test';
import assert from 'node:assert/strict';
import Bookmark from '../src/models/Bookmark.js';
import Event from '../src/models/Event.js';
import {
  addBookmark,
  removeBookmark,
  getMyBookmarks,
} from '../src/controllers/bookmarkController.js';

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

test('addBookmark returns 404 when event does not exist', async () => {
  const origFindById = Event.findById;
  Event.findById = async () => null;
  try {
    const res = createMockRes();
    await addBookmark({ params: { eventId: 'e1' }, user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 404);
  } finally {
    Event.findById = origFindById;
  }
});

test('addBookmark recovers gracefully from E11000 duplicate race', async () => {
  const origFindById = Event.findById;
  const origFindUpdate = Bookmark.findOneAndUpdate;
  const origFindOne = Bookmark.findOne;

  Event.findById = async () => ({ _id: 'e1' });
  Bookmark.findOneAndUpdate = async () => {
    const err = new Error('Duplicate');
    err.code = 11000;
    throw err;
  };
  Bookmark.findOne = async () => ({ _id: 'b1', user: 'u1', event: 'e1' });

  try {
    const res = createMockRes();
    await addBookmark({ params: { eventId: 'e1' }, user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data._id, 'b1');
  } finally {
    Event.findById = origFindById;
    Bookmark.findOneAndUpdate = origFindUpdate;
    Bookmark.findOne = origFindOne;
  }
});

test('removeBookmark deletes bookmark and returns 200', async () => {
  const origDelete = Bookmark.findOneAndDelete;
  Bookmark.findOneAndDelete = async () => ({ _id: 'b1' });
  try {
    const res = createMockRes();
    await removeBookmark({ params: { eventId: 'e1' }, user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
  } finally {
    Bookmark.findOneAndDelete = origDelete;
  }
});

test('getMyBookmarks filters out draft/unpublished events', async () => {
  const origFind = Bookmark.find;
  Bookmark.find = () => ({
    populate: () => ({
      sort: async () => [
        { event: { _id: 'e1', status: 'published' } },
        { event: { _id: 'e2', status: 'draft' } },
        { event: null },
      ],
    }),
  });
  try {
    const res = createMockRes();
    await getMyBookmarks({ user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.data[0]._id, 'e1');
  } finally {
    Bookmark.find = origFind;
  }
});

