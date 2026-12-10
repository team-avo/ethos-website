import type { CollectionConfig } from 'payload';

/** People who can log in to the CMS (Ethos staff and us). */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Admin' },
  auth: {
    // Lock the account for 10 minutes after 5 wrong passwords.
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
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
  fields: [{ name: 'name', type: 'text' }],
};
