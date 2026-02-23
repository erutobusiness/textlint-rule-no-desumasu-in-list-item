const { default: TextLintTester } = require("textlint-tester");
const rule = require("../index");

const tester = new TextLintTester();

const msg = (ending) =>
  `箇条書きの文末にですます調が使われています: "${ending}" → 体言止めにしてください`;

tester.run("no-desumasu-in-list-item", rule, {
  valid: [
    // 体言止め
    "- コンテンツの集約",
    // である調
    "- TypeScriptで実装する必要がある",
    // コードのみ
    "- `config.js`",
    // リンクのみ
    "- [テスト](https://example.com)",
    // ネスト
    "- 親項目\n  - 子項目の体言止め",
    // 本文（リスト外）のですますは無視
    "これはリスト外の文です。",
    // 番号付きリスト（体言止め）
    "1. 体言止めの項目",
    // allowPatterns
    {
      text: "- インストールしてください",
      options: { allowPatterns: ["ください"] },
    },
  ],
  invalid: [
    // です
    {
      text: "- これはテストです",
      errors: [{ message: msg("です") }],
    },
    // ます
    {
      text: "- テストを実行します",
      errors: [{ message: msg("ます") }],
    },
    // でした
    {
      text: "- 問題が発生しました",
      errors: [{ message: msg("ました") }],
    },
    // ません
    {
      text: "- 動作しません",
      errors: [{ message: msg("ません") }],
    },
    // です。（句点付き）
    {
      text: "- これはテストです。",
      errors: [{ message: msg("です。") }],
    },
    // ます。（句点付き）
    {
      text: "- テストを実行します。",
      errors: [{ message: msg("ます。") }],
    },
    // ください
    {
      text: "- インストールしてください",
      errors: [{ message: msg("ください") }],
    },
    // ましょう
    {
      text: "- 確認しましょう",
      errors: [{ message: msg("ましょう") }],
    },
    // でしょう
    {
      text: "- 問題ないでしょう",
      errors: [{ message: msg("でしょう") }],
    },
    // ネストの子項目
    {
      text: "- 親項目\n  - 子項目で問題があります",
      errors: [{ message: msg("ます") }],
    },
    // コード + ですます（コード以外の部分にですます）
    {
      text: "- `console.log()`を使用します",
      errors: [{ message: msg("ます") }],
    },
  ],
});
