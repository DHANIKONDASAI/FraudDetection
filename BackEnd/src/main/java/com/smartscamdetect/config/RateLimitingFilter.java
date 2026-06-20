package com.smartscamdetect.config;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitingFilter implements Filter {

    @Value("${app.rate-limit.capacity:20}")
    private double capacity;

    @Value("${app.rate-limit.tokens-per-second:2}")
    private double tokensPerSecond;

    private final Map<String, TokenBucket> limiters = new ConcurrentHashMap<>();

    private static class TokenBucket {
        private final double capacity;
        private final double tokensPerSecond;
        private double tokens;
        private long lastRefillTime;

        public TokenBucket(double capacity, double tokensPerSecond) {
            this.capacity = capacity;
            this.tokensPerSecond = tokensPerSecond;
            this.tokens = capacity;
            this.lastRefillTime = System.currentTimeMillis();
        }

        public synchronized boolean tryConsume() {
            refill();
            if (tokens >= 1.0) {
                tokens -= 1.0;
                return true;
            }
            return false;
        }

        private void refill() {
            long now = System.currentTimeMillis();
            double elapsedSeconds = (now - lastRefillTime) / 1000.0;
            if (elapsedSeconds > 0) {
                tokens = Math.min(capacity, tokens + (elapsedSeconds * tokensPerSecond));
                lastRefillTime = now;
            }
        }
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        if (request instanceof HttpServletRequest httpRequest && response instanceof HttpServletResponse httpResponse) {
            // Bypass preflight CORS checks from rate limits
            if ("OPTIONS".equalsIgnoreCase(httpRequest.getMethod())) {
                chain.doFilter(request, response);
                return;
            }

            String path = httpRequest.getRequestURI();
            
            // Apply rate limits to all scan operations and public API pathways
            if (path.startsWith("/api/scans") || path.startsWith("/api/public")) {
                String ip = httpRequest.getRemoteAddr();
                TokenBucket bucket = limiters.computeIfAbsent(ip, k -> new TokenBucket(capacity, tokensPerSecond));
                
                if (!bucket.tryConsume()) {
                    httpResponse.setStatus(429);
                    httpResponse.setContentType("application/json");
                    httpResponse.getWriter().write("{\"status\": 429, \"error\": \"Too Many Requests\", \"message\": \"Rate limit exceeded. Please wait before executing more scans.\"}");
                    return;
                }
            }
        }
        
        chain.doFilter(request, response);
    }
}
