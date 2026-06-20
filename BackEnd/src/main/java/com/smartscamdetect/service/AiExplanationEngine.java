package com.smartscamdetect.service;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AiExplanationEngine {

    public String generateExplanation(String type, int score, String threatLevel, List<String> reasons) {
        StringBuilder sb = new StringBuilder();

        // 1. Title/Verdict Header
        sb.append("### 🛡️ Threat Analysis Report\n\n");
        sb.append(String.format("**Analysis Target Type**: `%s`  \n", type));
        sb.append(String.format("**Calculated Risk Score**: `%d / 100`  \n", score));
        
        String levelIcon = "🟢";
        if ("MEDIUM_RISK".equals(threatLevel)) {
            levelIcon = "🟡";
        } else if ("HIGH_RISK".equals(threatLevel)) {
            levelIcon = "🔴";
        }
        sb.append(String.format("**Threat Level Classification**: %s **%s**  \n\n", levelIcon, threatLevel.replace("_", " ")));

        // 2. Verdict Summary Section
        sb.append("#### 📝 Verdict Summary\n");
        if (score >= 70) {
            sb.append("> **WARNING: High probability of phishing or scam activity.** This content exhibits severe indicators commonly associated with digital fraud campaigns. Direct interaction is highly discouraged.\n\n");
        } else if (score >= 30) {
            sb.append("> **ATTENTION: Suspicious markers detected.** This content displays multiple warning signs typical of unsolicited or bait messages. Exercise caution and verify the source.\n\n");
        } else {
            sb.append("> **SAFE / LOW RISK:** No significant malicious patterns were identified. However, always remain vigilant when interacting with unsolicited communications.\n\n");
        }

        // 3. Highlighted Risk Indicators
        sb.append("#### 🔍 Identified Indicators\n");
        if (reasons == null || reasons.isEmpty()) {
            sb.append("- No immediate suspicious technical markers detected.\n");
        } else {
            for (String reason : reasons) {
                sb.append(String.format("- %s\n", reason));
            }
        }
        sb.append("\n");

        // 4. Actionable Security Advice
        sb.append("#### 💡 Recommended Security Actions\n");
        if (score >= 70) {
            sb.append("1. ⚠️ **DO NOT click** on any link, download attachments, or copy-paste URLs from this source.\n");
            sb.append("2. 🛑 **DO NOT provide passwords**, OTPs, financial details, or personal documentation.\n");
            sb.append("3. 🗑️ Delete this message, block the sender number/email address, and report it to your organization's IT department or service provider.\n");
        } else if (score >= 30) {
            sb.append("1. 🔍 Manually browse to the official website of the service provider instead of clicking the links.\n");
            sb.append("2. 📞 Verify the communication through a separate, known official support channel.\n");
            sb.append("3. ⚠️ Avoid sharing or forwarding this content until authentication is confirmed.\n");
        } else {
            sb.append("1. Standard handling applies. Verify sender headers if clicking structural hyperlinks.\n");
            sb.append("2. Mark as safe if you recognize the origin.\n");
        }

        return sb.toString();
    }
}
