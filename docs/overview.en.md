# ProductPulse · Product analytics MVP

[Project home](../README.md) · [Case study in Russian](case-study.md)

ProductPulse helps a product team decide where to investigate drop-off. It combines an event log, daily activity, a four-step funnel and weekly retention cohorts. The project began as university coursework in user interface development.

## A decision for StudyFlow

StudyFlow is a fictional study planner. Its team has time to investigate one part of the customer journey. Should it start with onboarding or checkout?

| Last seven days | Unique users | Share of previous step |
| --- | ---: | ---: |
| Viewed a page | 100 | — |
| Signed up | 64 | 64% |
| Used the core feature | 24 | 37.5% |
| Made a purchase | 12 | 50% |

**Investigate onboarding first.** Forty people signed up without using the core feature. The funnel alone cannot explain why. I would verify event tracking and watch new users try to create their first study plan before testing an editable template.

The proposed experiment would measure the share of new accounts that save an edited plan within 24 hours of signup. Day-seven retention and seven-day purchase conversion would serve as guardrails. The demo uses synthetic data. No experiment has been run.

Two conversion rates illustrate the importance of choosing a denominator. The 12 buyers represent **12% of page visitors** who made it through the funnel and **8.3% of all 144 active users**. The second group includes 44 returning users who logged in without a page view during the period.

## Run locally

From the repository root, run these commands in separate terminals with Node.js 24 and npm.

```sh
npm --prefix server ci
npm --prefix server run demo
```

```sh
npm --prefix client ci
npm --prefix client run dev -- --host 127.0.0.1
```

Open the [funnel](http://127.0.0.1:5173/funnel) and [retention cohorts](http://127.0.0.1:5173/retention). The interface is in Russian. Restarting the demo resets the in-memory SQLite database. Run `npm --prefix server test` to check the example.

The React client calculates metrics from events served by an Express API. The funnel checks for a shared user ID across stages within seven calendar days. Event order and individual conversion windows are future work. This single-owner prototype has no access controls and is intended for local use.
