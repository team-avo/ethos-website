import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionAfterLoginHook,
  CollectionConfig,
  Field,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload';

/*
  The activity log (collections/Activity.ts): who changed what, and when. Every
  collection and global the editors work with records its changes here.

  Draft edits are autosaved every second or two, so they're merged: one "edited the
  draft" line per person and item, refreshed while they keep working (MERGE_MINUTES).
  Imports and scripts run without a logged-in person and aren't logged.
*/

const MERGE_MINUTES = 30;

type Action =
  | 'created'
  | 'edited'
  | 'editedDraft'
  | 'published'
  | 'unpublished'
  | 'deleted'
  | 'uploaded'
  | 'loggedIn';

type Doc = Record<string, unknown> & { id?: number | string; _status?: string | null };

/** Fields never worth listing as "changed". */
const IGNORED = new Set(['id', 'createdAt', 'updatedAt', '_status', 'sizes', 'legacy']);

/** "Title, Sections, SEO": the top-level fields that differ, by their label. */
function changedFields(fields: Field[], before: Doc | undefined, after: Doc): string[] {
  if (!before) return [];
  const names: string[] = [];
  const visit = (list: Field[]) => {
    for (const field of list) {
      if ('name' in field && field.name) {
        if (
          IGNORED.has(field.name) ||
          ('hidden' in field && field.hidden) ||
          (field.admin && 'hidden' in field.admin && field.admin.hidden)
        )
          continue;
        if (
          JSON.stringify(before[field.name] ?? null) !== JSON.stringify(after[field.name] ?? null)
        ) {
          const label = 'label' in field && typeof field.label === 'string' ? field.label : null;
          names.push(
            label ?? field.name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
          );
        }
      } else if ('fields' in field && Array.isArray(field.fields)) {
        visit(field.fields); // rows and collapsibles
      } else if (field.type === 'tabs') {
        for (const tab of field.tabs) {
          if ('name' in tab && tab.name) {
            if (
              JSON.stringify(before[tab.name] ?? null) !== JSON.stringify(after[tab.name] ?? null)
            )
              names.push(typeof tab.label === 'string' ? tab.label : tab.name);
          } else visit(tab.fields);
        }
      }
    }
  };
  visit(fields);
  return names;
}

function titleOf(collection: CollectionConfig, doc: Doc): string {
  const key = typeof collection.admin?.useAsTitle === 'string' ? collection.admin.useAsTitle : 'id';
  const value = doc[key] ?? doc.filename ?? doc.title ?? doc.name;
  return typeof value === 'string' && value ? value : `#${doc.id}`;
}

function singular(collection: CollectionConfig): string {
  const label = collection.labels?.singular;
  return typeof label === 'string' ? label : collection.slug;
}

type Entry = {
  action: Action;
  area: string;
  itemTitle?: string;
  item?: { relationTo: string; value: number | string };
  changes?: string[];
};

async function record(
  req: PayloadRequest,
  entry: Entry,
  user: PayloadRequest['user'] = req.user,
): Promise<void> {
  if (!user) return;
  const who = (typeof user.name === 'string' && user.name) || user.email || `User #${user.id}`;
  try {
    if ((entry.action === 'editedDraft' || entry.action === 'published') && entry.item) {
      // Still the same editing session? Refresh that line instead of adding one. Publishing
      // turns it into "published", keeping the list of what changed in the draft.
      const since = new Date(Date.now() - MERGE_MINUTES * 60_000).toISOString();
      const { docs } = await req.payload.find({
        collection: 'activity',
        where: {
          and: [
            { user: { equals: user.id } },
            { action: { equals: 'editedDraft' } },
            { 'item.relationTo': { equals: entry.item.relationTo } },
            { 'item.value': { equals: entry.item.value } },
            { updatedAt: { greater_than: since } },
          ],
        },
        sort: '-updatedAt',
        limit: 1,
        depth: 0,
        req,
      });
      const open = docs[0];
      if (open) {
        const changes = [
          ...new Set([...(open.changes?.split(', ') ?? []), ...(entry.changes ?? [])]),
        ]
          .filter(Boolean)
          .join(', ');
        await req.payload.update({
          collection: 'activity',
          id: open.id,
          data: { action: entry.action, itemTitle: entry.itemTitle, changes },
          depth: 0,
          req,
        });
        return;
      }
    }
    await req.payload.create({
      collection: 'activity',
      data: {
        user: user.id,
        who,
        action: entry.action,
        area: entry.area,
        itemTitle: entry.itemTitle,
        item: entry.item as never,
        changes: entry.changes?.join(', ') || undefined,
      },
      depth: 0,
      req,
    });
  } catch (error) {
    // The log must never stop someone's change from saving.
    req.payload.logger.error({ err: error, msg: 'Could not write to the activity log' });
  }
}

export const logChange: CollectionAfterChangeHook = async ({
  collection,
  doc,
  previousDoc,
  operation,
  req,
}) => {
  if (!req.user) return doc;
  const after = doc as Doc;
  const before = previousDoc as Doc | undefined;
  const versioned = Boolean(
    collection.versions && typeof collection.versions === 'object' && collection.versions.drafts,
  );
  // The editor saves drafts and autosaves with ?draft=true / ?autosave=true.
  const flag = (name: string) => {
    const value = (req.query as Record<string, unknown> | undefined)?.[name];
    return value === true || value === 'true' || req.searchParams?.get(name) === 'true';
  };
  const savingDraft = flag('draft') || flag('autosave');

  let action: Action;
  if (collection.upload && operation === 'create') action = 'uploaded';
  else if (!versioned) action = operation === 'create' ? 'created' : 'edited';
  else if (after._status === 'published') action = 'published';
  else if (before?._status === 'published' && !savingDraft) action = 'unpublished';
  else action = operation === 'create' ? 'created' : 'editedDraft';

  const changes = operation === 'update' ? changedFields(collection.fields, before, after) : [];
  // e.g. Payload's own bookkeeping on an account: nothing a person changed.
  if (action === 'edited' && !changes.length) return doc;
  await record(req, {
    action,
    area: singular(collection),
    itemTitle: titleOf(collection, after),
    item: { relationTo: collection.slug, value: after.id! },
    changes,
  });
  return doc;
};

export const logDelete: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  // The item is gone, so only its name is kept.
  await record(req, {
    action: 'deleted',
    area: singular(collection),
    itemTitle: titleOf(collection, doc as Doc),
  });
  return doc;
};

export const logGlobal: GlobalAfterChangeHook = async ({ global, doc, previousDoc, req }) => {
  const label = typeof global.label === 'string' ? global.label : global.slug;
  await record(req, {
    action: 'edited',
    area: 'Settings',
    itemTitle: label,
    changes: changedFields(global.fields, previousDoc as Doc, doc as Doc),
  });
  return doc;
};

export const logLogin: CollectionAfterLoginHook = async ({ req, user }) => {
  await record(req, { action: 'loggedIn', area: 'Account' }, { ...user, collection: 'users' });
  return user;
};

/** Adds the activity log hooks to a collection's own. */
export function withActivityLog(collection: CollectionConfig): CollectionConfig {
  return {
    ...collection,
    hooks: {
      ...collection.hooks,
      afterChange: [...(collection.hooks?.afterChange ?? []), logChange],
      afterDelete: [...(collection.hooks?.afterDelete ?? []), logDelete],
    },
  };
}
