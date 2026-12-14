'use client';

import { useEffect } from 'react';
import { createClientFeature } from '@payloadcms/richtext-lexical/client';
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext';
import { $getNearestBlockElementAncestorOrThrow } from '@payloadcms/richtext-lexical/lexical/utils';
import {
  $getSelection,
  $isRangeSelection,
  CLICK_COMMAND,
  COMMAND_PRIORITY_LOW,
} from '@payloadcms/richtext-lexical/lexical';

/*
  Browsers end a triple-click selection at the start of the next paragraph. Typing over
  a heading selected that way merged it with the text below. Lexical has a fix for this
  that Payload 3 doesn't load, so end the selection where the clicked paragraph ends.
*/
function TripleClickPlugin(): null {
  const [editor] = useLexicalComposerContext();
  useEffect(
    () =>
      editor.registerCommand(
        CLICK_COMMAND,
        (event) => {
          const selection = $getSelection();
          if (event.detail < 3 || !$isRangeSelection(selection)) return false;
          const { anchor, focus } = selection;
          if (selection.isCollapsed() || selection.isBackward() || focus.offset !== 0) return false;
          const clicked = $getNearestBlockElementAncestorOrThrow(anchor.getNode());
          if (!clicked.is($getNearestBlockElementAncestorOrThrow(focus.getNode()))) {
            focus.set(clicked.getKey(), clicked.getChildrenSize(), 'element');
          }
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    [editor],
  );
  return null;
}

export const TripleClickFeatureClient = createClientFeature({
  plugins: [{ Component: TripleClickPlugin, position: 'normal' }],
});
