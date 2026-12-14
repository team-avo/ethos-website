'use client';

import { useEffect } from 'react';
import { createClientFeature } from '@payloadcms/richtext-lexical/client';
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext';
import {
  $getNearestBlockElementAncestorOrThrow,
  mergeRegister,
} from '@payloadcms/richtext-lexical/lexical/utils';
import {
  $getSelection,
  $isRangeSelection,
  CLICK_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  SELECTION_CHANGE_COMMAND,
} from '@payloadcms/richtext-lexical/lexical';

/** Ends a selection that runs to the start of the next paragraph where this one ends. */
function $endWithParagraph(): void {
  const selection = $getSelection();
  if (!$isRangeSelection(selection) || selection.isCollapsed() || selection.isBackward()) return;
  const { anchor, focus } = selection;
  if (focus.offset !== 0) return;
  const clicked = $getNearestBlockElementAncestorOrThrow(anchor.getNode());
  if (clicked.is($getNearestBlockElementAncestorOrThrow(focus.getNode()))) return;
  // More than this paragraph: the editor dragged on to select several.
  if (!clicked.getTextContent().endsWith(selection.getTextContent().trim())) return;
  focus.set(clicked.getKey(), clicked.getChildrenSize(), 'element');
}

/*
  Browsers end a triple-click selection at the start of the next paragraph. Typing over
  a heading selected that way merged it with the text below. Lexical has a fix for this
  (NormalizeTripleClickSelectionExtension), but Payload 3 doesn't load it.
*/
function TripleClickPlugin(): null {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    // The browser may report the new selection before or after the click itself.
    let tripleClicked = false;
    const onMouseDown = (event: MouseEvent) => {
      tripleClicked = event.detail >= 3;
    };
    const onKeyDown = () => {
      tripleClicked = false;
    };
    const fix = () => {
      if (tripleClicked) $endWithParagraph();
      return false;
    };
    return mergeRegister(
      editor.registerRootListener((root, previous) => {
        previous?.removeEventListener('mousedown', onMouseDown, true);
        previous?.removeEventListener('keydown', onKeyDown, true);
        root?.addEventListener('mousedown', onMouseDown, true);
        root?.addEventListener('keydown', onKeyDown, true);
      }),
      editor.registerCommand(SELECTION_CHANGE_COMMAND, fix, COMMAND_PRIORITY_CRITICAL),
      editor.registerCommand(CLICK_COMMAND, fix, COMMAND_PRIORITY_CRITICAL),
    );
  }, [editor]);
  return null;
}

export const TripleClickFeatureClient = createClientFeature({
  plugins: [{ Component: TripleClickPlugin, position: 'normal' }],
});
