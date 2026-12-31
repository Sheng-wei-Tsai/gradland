type ImeKeyEvent = { keyCode: number; nativeEvent: { isComposing: boolean } };

/**
 * True when a keydown belongs to an input method (Zhuyin, Pinyin, Japanese, Korean), such as the
 * Enter that confirms a candidate. Safari ends the composition before that keydown, so
 * `isComposing` is already false there and only the legacy keyCode 229 identifies it.
 */
export function isImeKey(e: ImeKeyEvent): boolean {
  return e.nativeEvent.isComposing || e.keyCode === 229;
}
