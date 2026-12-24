# Court Clock

[Open Court Clock](https://coolcode.ca/courtclock/)

<!-- coolcode:guide -->
Select Canada and 2024/2025. The median was 183 days, yet 56,281 of 232,067 completed cases took more than a year. Quebec was missing from that release. Switch to Nova Scotia and choose a different offence to compare the shape of the distribution.
<!-- /coolcode:guide -->

## Data and interpretation

Statistics Canada tables [35-10-0028-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3510002801) and [35-10-0029-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3510002901) measure completed cases from first appearance to final decision. Missing counts remain null. National and jurisdictional reporting limits appear alongside the chart and in the table notes. No legal conclusions can be drawn about delays.

Selections run locally. Public selection links include an edition digest in the fragment. No login or personal details are needed. CoolCode's standard site metrics remain enabled. Source links open the publisher's site.

## Expand or customize

Set area and offence to exact published keys in settings.json, for example Nova Scotia and Total offences. New groups and fiscal years populate from the two ZIP files. Match total age, sex and case type in each table. Inspect reporting exclusions and labels when a new year is added. If the bands change, update labels, guard conditions and charts together. Each run transfers about 155 MB.

Install Python 3.12, curl and Node 24. From the repository root run the following commands. The offline build uses only the committed public data.

```sh
python3 -m pip install -r requirements.txt
python3 scripts/refresh.py
python3 -m unittest discover -s tests
node --test tests/*.test.mjs
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Inspect the public data and screenshots. Commit configuration, code and web/data together to main. The Pages workflow tests and deploys dist. Exclude build products. The refresh workflow runs monthly and also accepts manual dispatch. A change creates a normalized edition under web/data/archive. The index keeps the capture time and SHA-256 of each edition and a separate successful-check time. Unchanged checks leave earlier editions intact. Earlier observations in the first capture describe the history available from the publisher on that day.

For changes to scope, update tool.json, this guide and the [CoolCode registrations](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md).
