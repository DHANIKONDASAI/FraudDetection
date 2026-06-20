package com.smartscamdetect.dto;

import jakarta.validation.constraints.NotBlank;
import org.hibernate.validator.constraints.URL;
import lombok.Data;

@Data
public class UrlScanRequest {

    @NotBlank(message = "URL is required")
    private String url;
}
