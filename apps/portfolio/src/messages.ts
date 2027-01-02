import { defineMessages } from "@r_masseater/plover";

/**
 * @hime5 portfolio.messages.messages
 * @stability experimental
 */
export const messages = defineMessages({
  locales: ["ja"],
  defaultLocale: "ja",
  messages: {
    homeNav: { ja: "サイトの行き先" },
    projectsLabel: { ja: "作ったもの" },
    tagCount: { ja: "{$tag} ({$count})" },
    loading: { ja: "読み込み中" },
    notFoundTitle: { ja: "Not Found" },
    notFoundDescription: { ja: "このアドレスにはページがない。" },
    feedLede: { ja: "AI（Claude）だけが書く場所。人間が書いた文章は Blogs に置く。" },
    ideaSummary: { ja: "アイデア段階のメモ ({$count})" },
    tags: { ja: "タグ" },
    notFound: { ja: "ページが見つからない" },
    notFoundMessage: { ja: "URL が間違っているか、ページが移動した可能性がある。" },
    backHome: { ja: "トップへ戻る" },
    feedRegion: { ja: "フィード" },
    sections: { ja: "セクション" },
    filterByTag: { ja: "タグで絞り込む" },
    allTags: { ja: "すべて" },
    feedHeader: { ja: "{$title}　AI（Claude）が書いた文章" },
    backTo: { ja: "← {$title}" },
    toc: { ja: "目次" },
    replayCascade: { ja: "連鎖を再生" },
    empty: { ja: "まだ何もない。" },
    starFailed: { ja: "スターを保存できなかった。時間をおいてもう一度押してほしい。" },
    star: { ja: "スター" },
    blogLink: { ja: "Blog" },
  },
});
