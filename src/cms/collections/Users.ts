import type { CollectionConfig } from 'payload';
import { adminButNotSelf, adminOnly, adminOrSelf, isAdmin, loggedIn } from '../access';

/** People who can log in to the CMS (Ethos staff and us). */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
    defaultColumns: ['email', 'name', 'role'],
    // Editors change their own name and password from the account page (top right).
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    create: adminOnly,
    // Editors need colleagues' names for "... is currently editing this document".
    read: loggedIn,
    update: adminOrSelf,
    delete: adminButNotSelf,
    unlock: adminOnly,
  },
  hooks: {
    beforeChange: [
      // The first account on a new site has to be an admin: nobody else could add people.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data;
        const { totalDocs } = await req.payload.count({ collection: 'users', req });
        return totalDocs === 0 ? { ...data, role: 'admin' } : data;
      },
    ],
  },
  auth: {
    // Lock the account for 10 minutes after 5 wrong passwords.
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    cookies: {
      sameSite: 'Lax',
      // Never send the login over plain http. Off in development, which has no https.
      secure: Boolean(process.env.PAYLOAD_SERVER_URL?.startsWith('https://')),
    },
    forgotPassword: {
      // Reset links work for 1 hour.
      expiration: 60 * 60 * 1000,
      generateEmailSubject: () => 'Reset your Ethos Recovery website password',
      generateEmailHTML: (args) => {
        const token = args?.token ?? '';
        const origin = process.env.PAYLOAD_SERVER_URL || '';
        const url = `${origin}/admin/reset/${token}`;
        return `<p>Someone asked to reset the password for your Ethos Recovery website account.</p>
<p><a href="${url}">Choose a new password</a></p>
<p>This link works for 1 hour. If you didn't ask for this, you can ignore this email; your password stays the same.</p>`;
      },
    },
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Editor', value: 'editor' },
        { label: 'Admin', value: 'admin' },
      ],
      access: {
        create: ({ req }) => isAdmin(req.user),
        // Not your own role, so the last admin can't lock everyone out by mistake.
        update: ({ req, id }) => isAdmin(req.user) && String(id) !== String(req.user?.id),
      },
      admin: {
        description: 'Editors write, edit and publish. Admins can also delete and manage people.',
        // Hidden on the "create first user" screen, where it's always an admin.
        condition: (_data, _siblingData, { user }) => Boolean(user),
      },
    },
  ],
};
