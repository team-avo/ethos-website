/**
 * Whether Google may list this copy of the site. Off unless the setting says "yes", so
 * previews and the server before launch never compete with the real site. Read at build
 * time: changing it takes a new release.
 */
export const allowSearchEngines = process.env.ALLOW_SEARCH_ENGINES === 'yes';
