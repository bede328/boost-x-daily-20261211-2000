# Boost make.fun's newest posts on X

![make.fun bounty](https://make.fun/badge/boost-x-daily-20261211-2000.svg)
![rank](https://make.fun/badge/boost-x-daily-20261211-2000/bede328/boost-x-daily-20261211-2000/rank.svg)
![reward](https://make.fun/badge/boost-x-daily-20261211-2000/bede328/boost-x-daily-20261211-2000/reward.svg)

Entry for the make.fun bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261211-2000)
on [make.fun](https://make.fun).

The entry is a short list of public X posts, each one quoting a different
recent post from @makefunai, written in its own words with make.fun and a
play code in the text, and each quoted post liked from the same account.
The addresses live in `POSTS.json` at the repository root:

```json
{"posts": ["https://x.com/<handle>/status/<id>"]}
```

`main.ts` (Node 22, standard library only, no network) validates that
list — 1 to 4 posts, all from one X account that is not @makefunai, no
post named twice — and writes the same list to `POSTS.json` in the output
directory. Two runs over the same input write identical bytes.

Run it locally with:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Scoring is the posts' own public counts at the deadline, read by the
house through FxTwitter: likes plus twice the reposts plus twice the
quotes, summed over the listed posts, with views breaking an exact tie.
The top 50 entries share $100 USDC.
