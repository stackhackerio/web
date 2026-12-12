---
title: "TanStack Queryで、取ったデータの鮮度を扱う"
published: false
series: practical-data-fetching-in-nuxt
seriesOrder: 4
---

管理画面で詳細を開いてから、さっき見ていた一覧に戻る。ブラウザには前に取った一覧が残っていますが、サーバーの内容はその間に変わっているかもしれません。TanStack Queryに出会って、画面にあるデータはサーバーにあるものの写しなんだ、と考えるようになりました。Nuxtで最初にその写しを用意し、その後いつ読み直すかを、実装に沿って見ていきます。

## 使いどころ

たとえば、条件を指定して一覧を見ているとします。詳細を確認して同じ一覧に戻るなら、手元にある結果を表示しながら、必要なときに読み直せると便利です。詳細で投稿を保存したなら、その変更を使っている画面にも反映したい。取得した結果を持っておくことと、まだ新しいとみなして使うことを分けて考えられるのが、TanStack Queryのいいところです。

## 考え方

[TanStack Queryでは、既定で取得結果を古いとみなします](https://tanstack.com/query/v5/docs/framework/vue/guides/important-defaults)。そのQueryを使う部品がマウントされたときや、フォーカスが戻ったときには、手元の結果を使いながらバックグラウンドで読み直せます。`staleTime`は、取った結果をどのくらい新しいとみなすかの設定です。時間が過ぎることと、再取得が始まるきっかけは別です。

[Vue向けの公式SSRガイド](https://tanstack.com/query/v5/docs/framework/vue/guides/ssr)では、サーバーで先に取得した結果を`QueryClient`のキャッシュに入れ、その状態をブラウザ側で復元します。サーバーで取った一覧を、ブラウザでも同じキーで読める。最初の表示に使ったデータが、次の操作で使うキャッシュの出発点になります。

## 実装例

掲示板の[一覧の実装](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/layers/discussions/app/components/DiscussionsCollection.vue)では、Nuxt用の`@peterbud/nuxt-query`を使い、`onServerPrefetch()`でサーバー描画に必要なQueryを待ちます。[このアプリの設定](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/app/plugins/vue-query.ts)では`staleTime: 60_000`を指定しています。取得後60秒間は、新しく取り直すきっかけがあっても、通常の鮮度判定では新しいデータとして扱えます。これはこのアプリで選んだ時間です。

一覧と詳細の取得は、キーと取得関数を`queryOptions()`でまとめています。投稿を編集すると、[保存に成功したあと](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/layers/discussions/app/components/UpdateDiscussion.vue)に[次の関数](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/layers/discussions/app/queries/discussions.ts)を呼びます。

```ts
export async function invalidateUpdatedDiscussion(queryClient: QueryClient, id: string): Promise<void> {
  await Promise.all([
    invalidateDiscussionLists(queryClient),
    queryClient.invalidateQueries({ queryKey: DISCUSSION_QUERY_KEYS.detail(id) }),
  ]);
}
```

一つ目で、一覧の接頭辞に合うページ違いの一覧をまとめて無効化します。二つ目で、編集した一件の詳細を指定します。まだ60秒経っていなくても、保存によって変更を知ったときは、そのデータを古いと伝えられます。この画面では保存の成功を利用者に伝えてから、読み直しを進めます。

## 次の実装に残すこと

次に似た画面を作るときは、取得するデータのキーと、保存によって読み直したいキーをセットで考えます。加えて、画面へ戻ったときにどのくらいの時間なら取得済みの結果を新しいとみなせるかも決めます。設定値だけでなく、何の画面にどう使うかまで書いておくと、同じ判断を次の実装でもたどれます。

## まとめ

TanStack Queryでは、サーバーで取ったデータを引き継ぎ、どのくらい新しいとみなすかを決められます。保存で変更を知ったときには、影響を受ける一覧や詳細をキーで指定できます。取得した時刻から分かることと、操作で新しく分かったことを、どちらも画面の更新に活かせます。
