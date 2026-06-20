package com.smartscamdetect.controller;

import com.smartscamdetect.service.ScamMessageAnalyzer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/public/whatsapp")
public class WhatsAppWebhookController {

    @Autowired
    private ScamMessageAnalyzer scamMessageAnalyzer;

    public static class WhatsAppPayload {
        public String from;
        public String body;
    }

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, Object>> receiveWhatsApp(@RequestBody WhatsAppPayload payload) {
        if (payload.body == null || payload.body.trim().isEmpty()) {
            Map<String, Object> errResponse = new HashMap<>();
            errResponse.put("error", "Empty body content");
            return ResponseEntity.badRequest().body(errResponse);
        }

        ScamMessageAnalyzer.MessageAnalysisResult result = scamMessageAnalyzer.analyzeMessage(payload.body, "WHATSAPP");

        boolean isScam = result.score >= 40;
        String replyText;
        if (result.score >= 70) {
            replyText = "🚨 *SMART SCAM DETECT ALERT* 🚨\n" +
                    "This message has been flagged as a *HIGH RISK SCAM* (Score: " + result.score + "%).\n" +
                    "⚠️ *DO NOT* click any links or provide personal information.";
        } else if (result.score >= 30) {
            replyText = "⚠️ *SMART SCAM DETECT NOTICE* ⚠️\n" +
                    "This message contains *SUSPICIOUS* elements (Score: " + result.score + "%).\n" +
                    "Please verify the sender before taking any action.";
        } else {
            replyText = "✅ *SMART SCAM DETECT VERDICT* ✅\n" +
                    "This message appears to be *SAFE* (Score: " + result.score + "%).\n" +
                    "However, always stay cautious with unsolicited messages.";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("from", payload.from);
        response.put("isScam", isScam);
        response.put("riskScore", result.score);
        response.put("reasons", result.reasons);
        response.put("replyText", replyText);

        return ResponseEntity.ok(response);
    }
}
