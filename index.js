/**
 * 箇条書き（リストアイテム）の文末がですます調になっている箇所を検出する。
 *
 * 検出パターン:
 * - 「〜です」「〜です。」
 * - 「〜ます」「〜ます。」
 * - 「〜でした」「〜でした。」
 * - 「〜ました」「〜ました。」
 * - 「〜ません」「〜ません。」
 * - 「〜ください」「〜ください。」
 * - 「〜ましょう」「〜ましょう。」
 * - 「〜でしょう」「〜でしょう。」
 */

const DESUMASU_ENDINGS =
  /(です|ます|でした|ました|ません|ください|ましょう|でしょう)[。]?$/;

const defaultOptions = {
  // 許可する末尾パターン（正規表現文字列の配列）
  // 例: ["ください"] → 「〜ください」は許可
  allowPatterns: [],
};

module.exports = function noDesumasuInListItem(context, options = {}) {
  const { Syntax, getSource, RuleError, report } = context;
  const allowPatterns = (options.allowPatterns || defaultOptions.allowPatterns)
    .map((p) => new RegExp(p));

  return {
    [Syntax.ListItem](node) {
      const paragraphNodes = node.children.filter(
        (n) => n.type === Syntax.Paragraph,
      );
      const firstParagraph = paragraphNodes[0];
      if (!firstParagraph) return;

      // リンクのみの項目はスキップ
      if (
        firstParagraph.children.length === 1 &&
        firstParagraph.children[0].type === Syntax.Link
      ) {
        return;
      }

      const text = getSource(firstParagraph);

      // インラインコード・リンクを除去してから判定
      // バッククォートの中身やリンクURLは無視する
      const cleaned = text
        .replace(/`[^`]+`/g, "")
        .replace(/\[[^\]]*\]\([^)]*\)/g, "")
        .trimEnd();

      if (!cleaned) return;

      const match = cleaned.match(DESUMASU_ENDINGS);
      if (!match) return;

      // allowPatterns に一致する場合はスキップ
      const matchedEnding = match[1];
      if (allowPatterns.some((re) => re.test(matchedEnding))) return;

      // 元テキスト内での位置を特定
      const indexInOriginal = text.lastIndexOf(match[0]);

      report(
        firstParagraph,
        new RuleError(
          `箇条書きの文末にですます調が使われています: "${match[0]}" → 体言止めにしてください`,
          { index: indexInOriginal },
        ),
      );
    },
  };
};
