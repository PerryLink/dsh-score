# dsh-score

**किसी भी रिपॉजिटरी या npm पैकेज को साक्ष्य लिंक के साथ पांच-आयामी गुणवत्ता स्कोरकार्ड में बदलें—इंस्टॉल, रखरखाव, दस्तावेज़ीकरण, सुरक्षा और अनुपालन, हर अंक ट्रेस करने योग्य।**

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-score?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-score) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-score/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-score/actions/workflows/ci.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-score?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-score?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-score)

> टूलचेन एकीकरण सूचना: यह क्षमता एकीकृत डेवलपर CLI `dsh-dev` में एकीकृत हो चुकी है (नए वर्कफ़्लो के लिए `npx dsh-dev score` को प्राथमिकता दें); यह रिपॉजिटरी पिछली संगतता के लिए उपलब्ध है।

![DeepSeek Harness वेब UI में dsh-score वास्तविक टूल-परिणाम कार्ड](docs/assets/dsh-score-tool-card-2026-12-13.png)

*वास्तविक स्क्रीनशॉट (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `score` टूल कार्ड पांच-आयामी स्कोरकार्ड दिखाते हुए (88/100, ग्रेड B, निर्णय healthy, `install` ईमानदारी से `no-evidence` दर्ज)।*

## अवलोकन

`dsh-score` DeepSeek Harness प्लगइन के लिए स्थानीय पांच-आयामी गुणवत्ता स्कोरर है। किसी GitHub रिपॉजिटरी या npm पैकेज के लिए यह `gh api`, `npm view` और वैकल्पिक `test_drive` स्टोरेज रिकॉर्ड से रीड-ओनली साक्ष्य एकत्र करता है और संरचित स्कोरकार्ड (`schema: "dsh-score/v1"`) या JSON + Markdown लीडरबोर्ड जारी करता है। अमापित आयाम अनुमानित करने के बजाय ईमानदारी से `no-evidence` (0 अंक, भारित सामान्यीकरण से बाहर) दर्ज होते हैं।

## त्वरित शुरुआत

1. अपने DeepSeek Harness प्रोफ़ाइल में `dsh-score` इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-score
```

2. प्रोफ़ाइल रीलोड करें और जांचें कि प्लगइन माउंट हो गया है:

```sh
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: score'
```

3. किसी रिपॉजिटरी या पैकेज बैच को स्कोर करें:

```text
/score owner/repo
```

## मुख्य क्षमताएं

- **पांच-आयामी ट्रेस करने योग्य स्कोरिंग**: डिफ़ॉल्ट भार में इंस्टॉल (`25`), रखरखाव (`20`), दस्तावेज़ीकरण (`20`), सुरक्षा (`20`), और प्रोटोकॉल अनुपालन (`15`) शामिल हैं।
- **सख्त साक्ष्य अनुशासन**: हर आयाम `source`, संपादित `detail`, और `observedAt` लॉग करता है; अनुपस्थित साक्ष्य `no-evidence` रहता है और शेष भार पुनः सामान्यीकृत होते हैं।
- **बैच लीडरबोर्ड जॉब**: `/score <targets...>` `ctx.jobs` पर क्रमिक `score-batch` जॉब चलाता है और JSON + Markdown लीडरबोर्ड (`lb_...`) सहेजता है।
- **एम्बेड करने योग्य बैज और JSON एनवेलप**: `score_badge` shields.io एंडपॉइंट, स्टैंडअलोन SVG, Markdown स्निपेट और `dsh-score/badge/v1` JSON बनाता है।

## कार्यप्रणाली

![dsh-score साक्ष्य संग्रहण और पांच-आयामी स्कोरिंग प्रवाह](docs/assets/dsh-score-flow-v5-light.svg)

लक्ष्यों को रीड-ओनली `gh api`, `npm view --json` और वैकल्पिक `test_drive` स्टोरेज लुकअप के माध्यम से पांच-आयामी स्कोरर (`A`≥90, `B`≥75, `C`≥60, `D`≥40, अन्यथा `F`, या साक्ष्य न होने पर `N/A`) में भेजा जाता है। `storageDomain` मौजूद होने पर स्कोरकार्ड (`sc_...`) और लीडरबोर्ड (`lb_...`) `score` स्टोरेज डोमेन में सहेजे जाते हैं।

## कमांड, टूल और UI

| प्रविष्टि | प्रकार | विवरण |
| :--- | :--- | :--- |
| `score` | मॉडल टूल | किसी GitHub रेपो या npm पैकेज को स्कोर करता है; `refresh: true` और `background: true` का समर्थन करता है |
| `/score <targets...>` | स्लैश कमांड | लक्ष्यों को बैच-स्कोर करता है और लीडरबोर्ड ID (`lb_...`) लौटाता है |
| `score_report` | मॉडल टूल | सहेजा गया स्कोरकार्ड (`sc_...`), लीडरबोर्ड (`lb_...`), या नवीनतम लीडरबोर्ड प्राप्त करता है |
| `score_badge` | मॉडल टूल | किसी लक्ष्य या स्कोरकार्ड के लिए shields.io बैज और पांच-आयामी JSON बनाता है |
| `score-batch` | बैकग्राउंड जॉब | `ctx.jobs` पर क्रमिक बैच स्कोरिंग चलाता है |

## कॉन्फ़िगरेशन

पूर्ण 10-कुंजी कॉन्फ़िगरेशन संदर्भ [docs/configuration.md](docs/configuration.md) में है।

| कुंजी | डिफ़ॉल्ट | विवरण |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | `gh` / `npm` जांच के लिए प्रति-कमांड टाइमआउट (ms) |
| `outputTailBytes` | `8000` | प्रति जांच संपादित आउटपुट टेल सीमा (बाइट्स) |
| `cacheMaxAgeMs` | `86400000` | स्कोरकार्ड कैश TTL (ms; `0` कैश अक्षम करता है) |
| `staleCommitWarnDays` | `90` | रखरखाव चेतावनी से पहले अंतिम कमिट/रिलीज़ के बाद के दिन |
| `staleCommitFailDays` | `365` | रखरखाव विफलता से पहले अंतिम कमिट/रिलीज़ के बाद के दिन |
| `maxBatchTargets` | `20` | प्रति `/score` बैच अनुमत अधिकतम लक्ष्य |
| `batchConcurrency` | `1` | बैच समवर्तीता (दर सीमा से बचने हेतु डिफ़ॉल्ट क्रमिक) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | प्रति-आयाम भार मानचित्र (प्रत्येक `0`–`100`) |

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **केवल रीड-ओनली निरीक्षण**: रीड-ओनली `gh api` और `npm view` चलाता है; लक्ष्य पैकेज को कभी इंस्टॉल, बिल्ड या निष्पादित नहीं करता।
- **घोषित अनुमतियां**: `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`।
- **वैकल्पिक स्थायित्व**: होस्ट प्रोफ़ाइल में `storageDomain` न होने पर भी स्कोरिंग मेमोरी में चलती है और स्थायित्व स्पष्ट कारण के साथ अक्षम रहता है।

## संगतता

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · अंतिम सत्यापन `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

Cordis 4.3.0 पर प्लगइन शुरू होते समय `gh` और `npm` का पता लगाने के लिए `Fiber.task` कॉलबैक का उपयोग करता है। पुराने संस्करणों में यह विधि न होने पर प्लगइन सीधे खोज शुरू करता है।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **14,141** (2026-08-17 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-score); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

| सतह | समर्थित सीमा |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |

## एक्सटेंशन और उन्नत उपयोग

- एक ही प्रोफ़ाइल में `dsh-test-drive` के साथ उपयोग करें ताकि `install` आयाम स्वतः वास्तविक पृथक इंस्टॉल-स्मोक रिकॉर्ड ले सके।
- सार्वजनिक साक्ष्य सूचकांक [`dsh-attention-index`](https://github.com/PerryLink/dsh-attention-index) में उपलब्ध है।

## सामान्य प्रश्न (FAQ)

- **क्या यह `storageDomain` के बिना विफल होता है?** नहीं; `score` चलता है और स्थायित्व अक्षम होने पर भी परिणाम लौटाता है।
- **क्या साक्ष्य न होने पर यह स्कोर गढ़ता है?** कभी नहीं; अमापित आयाम `no-evidence` रहते हैं और हर से बाहर रखे जाते हैं।
- **24 घंटे के कैश को कैसे बायपास करें?** `score` को `refresh: true` पास करें या `cacheMaxAgeMs: 0` सेट करें।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-score` PerryLink DSH प्लगइन परिवार का हिस्सा है और संपूर्ण प्लगइन गुणवत्ता सत्यापन के लिए `dsh-test-drive` व `dsh-clinic` के साथ काम करता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

लाइसेंस: [Apache-2.0](LICENSE)।

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-score) · [Gitee](https://gitee.com/perrylink/dsh-score) · [npm](https://www.npmjs.com/package/dsh-score)
<!-- /automd:footer -->
