# WorkLedger · 工时账本

[简体中文](README.zh-CN.md) · [Download Android 1.4.0](https://github.com/Thomas6591/overtime-notes/raw/refs/heads/main/downloads/WorkLedger-1.4.0.apk) · [Checksums](downloads/SHA256SUMS)

**How much did those late nights earn you?** Log overtime, see what goes into pay or time off, and take an annual statement to your next payroll review. No account, ads, analytics or internet permission. English and Simplified Chinese. Android 8.0 or later.

<img src="docs/screens/english.png" width="300" alt="WorkLedger showing an overtime goal and timer"> <img src="docs/screens/demo.gif" width="300" alt="Sample data in the bilingual pay calculator and annual statement">

## From shift to statement

1. Start and stop the timer in the app or from the home screen widget. Review breaks and category before saving. For rotating shifts, open Add → Batch, choose a start date and generate the rest of the month.
2. Choose **Pay & leave**. Enter salary and base hours, set multipliers and mark categories for 1:1 time off. Review the live breakdown and save for this period. Each period must be saved separately. Earlier settings are offered as a starting point only.
3. Open **Annual report** for a breakdown by settlement month, cumulative leave through the selected month, Excel or CSV export, and Android printing. PDF availability depends on the system print service.

Estimates use Chinese yuan and round each category to the nearest cent. Unconfigured periods contribute hours only. The suggested hours and rates are editable examples. Holidays are tagged manually. Time is measured in local clock minutes, without daylight-saving adjustments. [Calculation rules and limitations](README.zh-CN.md)

## Moving from Overtime Notes

Keep your old installation. Export a full JSON backup from Data. Install WorkLedger alongside it (new application ID cn.lan.workledger). Import the backup, choose whether to replace settings, and verify records and periods before removing anything. Recheck locks and reminders. Backups contain unencrypted salary data. A spreadsheet is not a restorable backup.

## Building and testing

Linux, Java 17+, Python 3 and Node 20+. The first build downloads checksum-verified Android tools. Use a current Android System WebView.

```sh
python3 build.py
npm ci
npm test
npx playwright install chromium
npm run test:ui
```

Local development builds use a separate key. For your own release set OVERTIME_KEYSTORE, OVERTIME_KEY_ALIAS and OVERTIME_KEYSTORE_PASSWORD, then run `python3 build.py --release`. Never commit signing material. See [validation notes](docs/VALIDATION-1.4.0.md). [MIT license](LICENSE).
