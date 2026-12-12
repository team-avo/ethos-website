import type { Access } from 'payload';

/** Logged-in editors see drafts; the public site only ever gets published items. */
export const publishedOrLoggedIn: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } };

export const loggedIn: Access = ({ req }) => Boolean(req.user);
