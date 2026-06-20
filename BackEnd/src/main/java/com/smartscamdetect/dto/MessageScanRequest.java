package com.smartscamdetect.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MessageScanRequest {

    @NotBlank(message = "Message content is required")
    private String content;

    @NotBlank(message = "Message type is required (e.g. SMS, WHATSAPP, EMAIL)")
    private String type;
}
