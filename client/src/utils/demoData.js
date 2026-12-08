/**
 * Generates a valid, playable 30-second WAV audio Blob URL in-memory
 * so the Demo Workspace media player works offline & without external CDN issues.
 */
let cachedDemoAudioUrl = null;

export function getDemoAudioUrl() {
  if (cachedDemoAudioUrl) return cachedDemoAudioUrl;
  try {
    const sampleRate = 8000;
    const durationSec = 30;
    const numSamples = sampleRate * durationSec;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    const writeString = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    // Subtle, pleasant ambient chord pulses every few seconds
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const env = Math.max(0, Math.sin(Math.PI * ((t % 3) / 3))) * 0.12;
      const sample =
        (Math.sin(2 * Math.PI * 220 * t) +
          0.5 * Math.sin(2 * Math.PI * 277.18 * t) +
          0.5 * Math.sin(2 * Math.PI * 329.63 * t)) *
        env;
      view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    cachedDemoAudioUrl = URL.createObjectURL(blob);
    return cachedDemoAudioUrl;
  } catch {
    return null;
  }
}

export function getDemoFiles() {
  const audioUrl = getDemoAudioUrl();
  return [
    {
      _id: 'demo-pdf-1',
      id: 'demo-pdf-1',
      filename: 'Q3_Financial_Report_2025.pdf',
      type: 'pdf',
      uploaded_at: Date.now() - 3600 * 1000,
      summary:
        'Q3 revenue reached $48.2M (+22% YoY). Hardware freight costs rose 14.2% due to EMEA warehouse migration, with gross margin projected to rebound above 68% in Q4.',
      text: `Q3 2025 FINANCIAL REPORT — EXECUTIVE SUMMARY

1. Revenue & Growth
Total Q3 revenue reached $48.2M, representing 22% year-over-year growth driven by Enterprise SaaS renewals and self-hosted deployments.

2. Gross Margin & Freight Costs (Page 18)
Gross margin compressed temporarily by 140 bps to 64.1% due to a 14.2% surge in expedited air freight during the EMEA warehouse migration.

3. Q4 Outlook & Guidance
With the EMEA hub now operational, freight surcharges are expected to normalize, restoring gross margin above 68% in Q4 2025.

4. Enterprise Tier SLA
Includes SOC2 Type II compliance, custom SAML SSO, air-gapped vector indexing, and 99.95% uptime guarantee.`
    },
    {
      _id: 'demo-audio-1',
      id: 'demo-audio-1',
      filename: 'Earnings_Call_Q3_Debrief.wav',
      type: 'audio',
      media_url: audioUrl,
      url: audioUrl,
      uploaded_at: Date.now() - 1800 * 1000,
      summary:
        'CFO Sarah Jenkins addresses Q3 freight surcharges at [00:05], confirms Q4 margin recovery above 68% at [00:14], and previews self-hosted Enterprise AI at [00:22].',
      segments: [
        {
          id: 0,
          start: 0,
          end: 5,
          text: 'Welcome everyone to the Q3 earnings debrief. Revenue grew 22% year over year to $48.2 million.'
        },
        {
          id: 1,
          start: 5,
          end: 14,
          text: 'On margin compression: we incurred one-time expedited air freight surcharges during the EMEA warehouse migration, which raised logistics costs by 14.2%.'
        },
        {
          id: 2,
          start: 14,
          end: 22,
          text: 'Those surcharges are strictly non-recurring. We expect gross margin to rebound above 68% in Q4.'
        },
        {
          id: 3,
          start: 22,
          end: 30,
          text: 'Finally, our self-hosted Enterprise tier with air-gapped vector indexing and SAML SSO launches next month.'
        }
      ],
      text: `[00:00] Welcome everyone to the Q3 earnings debrief. Revenue grew 22% year over year to $48.2 million.
[00:05] On margin compression: we incurred one-time expedited air freight surcharges during the EMEA warehouse migration, which raised logistics costs by 14.2%.
[00:14] Those surcharges are strictly non-recurring. We expect gross margin to rebound above 68% in Q4.
[00:22] Finally, our self-hosted Enterprise tier with air-gapped vector indexing and SAML SSO launches next month.`
    }
  ];
}

function searchDemoKnowledgeBase(question) {
  const stopWords = new Set(['what', 'is', 'the', 'this', 'that', 'about', 'how', 'when', 'where', 'who', 'why', 'are', 'was', 'were', 'does', 'did', 'can', 'tell', 'me', 'in', 'on', 'of', 'to', 'for', 'and', 'or', 'a', 'an']);
  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w));

  if (tokens.length === 0) return null;

  const files = getDemoFiles();
  const hits = [];

  for (const f of files) {
    const lines = (f.text || '').split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const lower = line.toLowerCase();
      const score = tokens.reduce((acc, t) => acc + (lower.includes(t) ? 1 : 0), 0);
      if (score > 0) {
        hits.push({ score, filename: f.filename, line });
      }
    }
  }

  if (hits.length === 0) return null;

  hits.sort((a, b) => b.score - a.score);
  const top = hits.slice(0, 4);
  const formatted = top.map(h => `- **${h.line}** — 【${h.filename}】`).join('\n');

  return `### Relevant Matches Found

${formatted}`;
}

export function getDemoAnswer(question) {
  const q = question.trim().toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|yo|hola|good\s+(morning|afternoon|evening))\b[!.?]*$/i.test(q)) {
    return `Hi! I'm **DocuMind AI** running in **Demo Mode** with 2 pre-loaded files:

- 【Q3_Financial_Report_2025.pdf】 — Q3 revenue, margin compression, Q4 outlook, and Enterprise SLA.
- 【Earnings_Call_Q3_Debrief.wav】 — CFO earnings call with clickable timestamps ([00:00]–[00:22]).

Try asking: *"What is this PDF about?"*, *"Why did margins drop?"*, or *"Compare the PDF and audio call."*`;
  }

  // Cross-document comparison
  if (q.includes('contradict') || q.includes('differ') || q.includes('compare') || q.includes('both')) {
    return `### Cross-Document Verification

No major contradictions were found between 【Q3_Financial_Report_2025.pdf】 and 【Earnings_Call_Q3_Debrief.wav】 — both sources align:

| Metric | Written Report 【Q3_Financial_Report_2025.pdf】 | Spoken Call 【Earnings_Call_Q3_Debrief.wav】 |
| :--- | :--- | :--- |
| **Q3 Revenue** | $48.2M (+22% YoY) | $48.2M (+22% YoY) at [00:00] |
| **Freight Impact** | +14.2% expedited air freight | Confirmed one-time EMEA surcharge at [00:05] |
| **Q4 Margin Target** | Rebound above **68%** | Reaffirmed **68%+** recovery at [00:14] |

> *Note:* The audio call at [00:22] adds launch timing (*"next month"*) for the self-hosted Enterprise tier that isn't dated in the PDF.`;
  }

  // Action items / decisions / timestamps
  if (q.includes('action') || q.includes('decision') || q.includes('timestamp')) {
    return `### Key Decisions & Timestamps

- [00:00] Revenue milestone confirmed at **$48.2M** (+22% YoY) in 【Earnings_Call_Q3_Debrief.wav】.
- [00:05] EMEA warehouse migration caused a **14.2%** one-time freight surge, matching Page 18 of 【Q3_Financial_Report_2025.pdf】.
- [00:14] Guidance locked for **68%+ gross margin** recovery in Q4.
- [00:22] Self-hosted Enterprise tier (*SAML SSO*, *air-gapped vector indexing*) scheduled to launch next month.`;
  }

  // PDF-specific questions
  if ((q.includes('pdf') || q.includes('report') || q.includes('document')) && !q.includes('audio') && !q.includes('call')) {
    return `### Overview of 【Q3_Financial_Report_2025.pdf】

The report covers 4 main sections:

1. **Revenue & Growth**: Q3 revenue reached **$48.2M** (**+22% YoY**), driven by Enterprise SaaS renewals and self-hosted deployments.
2. **Gross Margin & Freight (Page 18)**: Gross margin compressed temporarily by **140 bps** to **64.1%** due to a **14.2%** surge in expedited air freight during the EMEA warehouse migration.
3. **Q4 Outlook**: Freight surcharges normalize now that the EMEA hub is operational, restoring gross margin above **68%** in Q4 2025.
4. **Enterprise Tier SLA**: Includes **SOC2 Type II**, custom **SAML SSO**, **air-gapped vector indexing**, and a **99.95% uptime guarantee**.`;
  }

  // Audio-specific questions
  if (q.includes('audio') || q.includes('call') || q.includes('recording') || q.includes('wav') || q.includes('say') || q.includes('speak')) {
    return `### Breakdown of 【Earnings_Call_Q3_Debrief.wav】

Here are the timestamped highlights from CFO Sarah Jenkins:

- [00:00] **Top-Line Growth**: *"Revenue grew 22% year over year to $48.2 million."*
- [00:05] **Margin Compression**: Explains the **14.2%** logistics cost increase from one-time expedited air freight during the EMEA migration.
- [00:14] **Q4 Recovery**: Confirms surcharges are non-recurring and gross margin rebounds above **68%** in Q4.
- [00:22] **Product Launch**: Self-hosted Enterprise tier with **air-gapped vector indexing** and **SAML SSO** launches next month.`;
  }

  // Margin / freight / cost
  if (q.includes('margin') || q.includes('freight') || q.includes('emea') || q.includes('cost') || q.includes('dip') || q.includes('compress') || q.includes('cfo')) {
    return `### Margin & Freight Cost Analysis

- **What happened**: Gross margin dipped by **140 bps** to **64.1%** because expedited air freight costs jumped **14.2%** during the EMEA warehouse migration 【Q3_Financial_Report_2025.pdf】.
- **CFO Clarification**: At [00:05] in 【Earnings_Call_Q3_Debrief.wav】, CFO Sarah Jenkins confirmed these surcharges were *strictly non-recurring*.
- **Q4 Recovery**: Gross margin is projected to rebound above **68%** in Q4 [00:14].`;
  }

  // Revenue / growth
  if (q.includes('revenue') || q.includes('growth') || q.includes('sales') || q.includes('48.2') || q.includes('yoy')) {
    return `### Q3 Revenue & Growth

- **Total Revenue**: **$48.2M** (**+22% YoY**) 【Q3_Financial_Report_2025.pdf】.
- **Growth Drivers**: Enterprise SaaS renewals and self-hosted deployments.
- **Audio Confirmation**: Mentioned at [00:00] in 【Earnings_Call_Q3_Debrief.wav】.`;
  }

  // Enterprise / SLA / roadmap / uptime
  if (q.includes('enterprise') || q.includes('sso') || q.includes('soc2') || q.includes('sla') || q.includes('uptime') || q.includes('launch') || q.includes('roadmap') || q.includes('self-hosted')) {
    return `### Enterprise Tier & SLA Details

- **Security & Auth**: **SOC2 Type II** compliance, custom **SAML SSO**, and **air-gapped vector indexing** 【Q3_Financial_Report_2025.pdf】.
- **Reliability**: **99.95% uptime guarantee**.
- **Launch Timeline**: Confirmed to launch **next month** at [00:22] in 【Earnings_Call_Q3_Debrief.wav】.`;
  }

  // Summary / bullets
  if (q.includes('summar') || q.includes('bullet') || q.includes('key') || q.includes('topic') || q.includes('main')) {
    return `### 3-Bullet Executive Summary

1. **Strong Top-Line Growth**: Q3 revenue reached **$48.2M** (+22% YoY), driven by Enterprise SaaS renewals 【Q3_Financial_Report_2025.pdf】.
2. **Temporary Margin Dip**: Gross margin dipped to **64.1%** due to a one-time **14.2%** air freight surcharge during the EMEA migration, explained by the CFO at [00:05] in 【Earnings_Call_Q3_Debrief.wav】.
3. **Q4 Rebound & Enterprise Launch**: Margins normalize above **68%** in Q4 [00:14], alongside the self-hosted Enterprise tier launch [00:22].`;
  }

  // Keyword search across actual demo files before falling back
  const searchHit = searchDemoKnowledgeBase(question);
  if (searchHit) {
    return searchHit;
  }

  return `I didn't find an exact match for *"${question.trim()}"* in the 2 demo files (【Q3_Financial_Report_2025.pdf】 and 【Earnings_Call_Q3_Debrief.wav】).

Try asking about:
- **Revenue & Q3 growth** (*"What was Q3 revenue?"*)
- **Margin compression & freight costs** (*"Why did gross margin drop?"*)
- **Q4 outlook & Enterprise SLA** (*"What does the Enterprise tier include?"*)
- **Audio call timestamps** (*"What did the CFO say in the audio?"*)`;
}
