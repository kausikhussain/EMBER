# Performance report

## Measured results

The production static export was served locally and tested with Lighthouse 12.8.2 using headless Chromium 160, a simulated mobile profile, and software WebGL. These are individual runs on the test host, not field data or measurements from an actual phone.

| Metric | Before scene splitting | After, run 1 | After, final run |
| --- | ---: | ---: | ---: |
| Performance score | 33/100 | 37/100 | 34/100 |
| First Contentful Paint | 2.9 s | 2.9 s | 2.9 s |
| Largest Contentful Paint | 11.7 s | 11.9 s | 12.0 s |
| Total Blocking Time | 4,660 ms | 2,720 ms | 4,920 ms |
| Cumulative Layout Shift | 0.004 | 0.014 | 0.003 |
| Main-thread work | 13.0 s | 9.7 s | 13.7 s |
| Transferred resources reported | 1,937 KiB | 1,943 KiB | 1,943 KiB |

The result remains poor for a production mobile target. Blocking varied substantially across the two post-change runs and LCP did not improve, so these samples do not establish a reliable performance improvement. The retained final JSON is `outputs/performance/lighthouse-final.json`. Lighthouse's accessibility, best-practices, and SEO category scores were each 100 in the final run, but those automated checks do not establish full accessibility or security compliance. Its label-content-name advisory should be reviewed manually. The local test server does not reproduce Cloudflare compression or the `_headers` caching policy, so its cache and transfer findings should not be treated as deployment measurements.

## Browser trace and memory sample

`npm run profile` uses a 390×844 Chromium viewport with 4× CPU throttling, cycles the story and products twice, and writes a Chrome Performance trace and metrics under `outputs/performance/`. The final run recorded 3,951 ms from navigation to the intro finishing, JavaScript heap after forced collection rising from 7,996,196 to 10,450,656 bytes (+2,454,460 bytes), and no uncaught page errors. This is a small synthetic sample, not proof of a leak or leak-free operation. GPU memory and physical-device behavior were not measured.

## Changes and next steps

The scene is loaded in its own client chunk; the intro waits for renderer/font readiness but has a hard deadline; font subsets are self-hosted; the scene sleeps beyond the range; phone textures and device pixel ratio are capped. Follow-up work should profile on representative Android and iOS hardware, reduce the Three.js/Drei startup and shader compilation cost, optimize long layout tasks and run repeated Lighthouse samples on the actual hosting environment. Do not claim production mobile performance until these checks pass agreed targets.
