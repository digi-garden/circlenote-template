// 画面の文言。コンポーネントに直接書かず、ここにまとめる（docs/conventions.md 3章）。

export const messages = {
  /** CircleNote の共通シェル（brand-assets の templates/circlenote） */
  brand: 'CircleNote',
  appName: 'サンプルツール',
  tagline: 'サンプルツールの説明（1〜2文）。',

  // ここから下は雛形のサンプル画面の文言。新しいツールでは置き換える
  sample: {
    label: '入力した文字を数えます',
    placeholder: 'ここに文字を入力',
    count: (n: number) => `${n} 文字`,
    privacy: '入力した内容はこのタブの中だけで処理され、送信も保存もされません',
  },

  footer: {
    toolsLabel: 'CircleNoteの他のツール',
    policyLabel: '利用規約・プライバシー等',
    licenses: 'OSSライセンス',
    terms: '利用規約',
    privacy: 'プライバシーポリシー',
    by: 'by',
    provider: 'digi-garden',
    copyright: '© 2026 digi-garden',
  },

  crashed: {
    title: '問題が発生しました',
    /** 再読み込みのキーは OS に合わせる（Mac は ⌘R、それ以外は F5） */
    body: (mac: boolean) =>
      `ページを再読み込みしてください（${mac ? '⌘R' : 'F5 キー'}）。入力した内容は失われます。`,
  },
} as const;
