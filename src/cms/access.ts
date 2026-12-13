import type { Access, PayloadRequest } from 'payload';

/*
  Two roles (see collections/Users.ts):
  - admin:  everything, including deleting and managing people.
  - editor: writes, edits and publishes content. Can't delete, and can't manage people.
  Creating and updating content needs no rule here: Payload's default is "logged in".
*/
export const isAdmin = (user: PayloadRequest['user'] | undefined): boolean =>
  user?.role === 'admin';

export const adminOnly: Access = ({ req }) => isAdmin(req.user);

/** Logged-in editors see drafts; the public site only ever gets published items. */
export const publishedOrLoggedIn: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } };

export const loggedIn: Access = ({ req }) => Boolean(req.user);

/** Admins change anyone's account; editors only their own. */
export const adminOrSelf: Access = ({ req }) => {
  if (!req.user) return false;
  return isAdmin(req.user) || { id: { equals: req.user.id } };
};

/** Admins can delete anyone but themselves, so there is always an admin left. */
export const adminButNotSelf: Access = ({ req }) =>
  req.user && isAdmin(req.user) ? { id: { not_equals: req.user.id } } : false;
