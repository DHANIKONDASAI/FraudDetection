package com.smartscamdetect.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartscamdetect.config.TestRedisConfig;
import com.smartscamdetect.dto.MessageScanRequest;
import com.smartscamdetect.dto.UrlScanRequest;
import com.smartscamdetect.service.FakeJobDetector;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestRedisConfig.class)
@Transactional
@WithMockUser(username = "testuser", roles = {"USER"})
public class ScanIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void testUrlScanEndpoint() throws Exception {
        UrlScanRequest request = new UrlScanRequest();
        request.setUrl("https://safe-google.com");

        mockMvc.perform(post("/api/scans/url")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("URL"))
                .andExpect(jsonPath("$.content").value("https://safe-google.com"))
                .andExpect(jsonPath("$.riskScore").isNumber())
                .andExpect(jsonPath("$.threatLevel").isNotEmpty())
                .andExpect(jsonPath("$.explanation").isNotEmpty());
    }

    @Test
    public void testMessageScanEndpoint() throws Exception {
        MessageScanRequest request = new MessageScanRequest();
        request.setType("SMS");
        request.setContent("You have won a free gift card. Claim urgently.");

        mockMvc.perform(post("/api/scans/message")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("SMS"))
                .andExpect(jsonPath("$.content").value("You have won a free gift card. Claim urgently."))
                .andExpect(jsonPath("$.riskScore").isNumber())
                .andExpect(jsonPath("$.threatLevel").isNotEmpty());
    }

    @Test
    public void testFakeJobScanEndpoint() throws Exception {
        FakeJobDetector.JobScanRequest request = new FakeJobDetector.JobScanRequest();
        request.title = "Virtual Assistant";
        request.description = "Immediate start remote typing job. Refundable training fee of $100 is required.";
        request.contactEmail = "hiring@gmail.com";
        request.salaryInfo = "$45 per hour";

        mockMvc.perform(post("/api/scans/job-offer")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verdict").value("FAKE_JOB_FRAUD"))
                .andExpect(jsonPath("$.threatLevel").value("HIGH_RISK"))
                .andExpect(jsonPath("$.riskScore").isNumber());
    }
}
