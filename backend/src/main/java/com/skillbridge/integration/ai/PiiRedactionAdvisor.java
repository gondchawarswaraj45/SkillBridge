package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiContext;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class PiiRedactionAdvisor implements AiAdvisor {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("(?<!\\d)(?:\\+91[-\\s]?)?[6-9]\\d{9}(?!\\d)");
    private static final Pattern PAN_PATTERN =
            Pattern.compile("\\b[A-Z]{5}[0-9]{4}[A-Z]\\b");
    private static final Pattern AADHAAR_PATTERN =
            Pattern.compile("\\b\\d{4}[-\\s]\\d{4}[-\\s]\\d{4}\\b");
    private static final Pattern SECRET_KEY_PATTERN =
            Pattern.compile("\\b(?:sk-[a-zA-Z0-9]{16,}|AIza[0-9A-Za-z_-]{20,})\\b");

    private final AiProperties properties;

    @Override
    public int getOrder() {
        return 30;
    }

    @Override
    public AiResponse advise(AiContext context, AiAdvisorChain chain) {
        if (!properties.isPiiRedactionEnabled()) {
            return chain.next(context);
        }
        String text = context.request().userPrompt();
        int totalRedactions = 0;

        RedactionResult r;
        r = redact(text, EMAIL_PATTERN, "[REDACTED_EMAIL]");
        totalRedactions += r.count();
        text = r.text();

        r = redact(text, SECRET_KEY_PATTERN, "[REDACTED_API_KEY]");
        totalRedactions += r.count();
        text = r.text();

        r = redact(text, AADHAAR_PATTERN, "[REDACTED_ID]");
        totalRedactions += r.count();
        text = r.text();

        r = redact(text, PAN_PATTERN, "[REDACTED_PAN]");
        totalRedactions += r.count();
        text = r.text();

        r = redact(text, PHONE_PATTERN, "[REDACTED_PHONE]");
        totalRedactions += r.count();
        text = r.text();

        if (totalRedactions > 0) {
            AiContext updated = context.withRequest(
                    context.request().withUserPrompt(text),
                    totalRedactions,
                    "PII_REDACTED:" + totalRedactions
            );
            return chain.next(updated);
        }
        return chain.next(context);
    }

    private RedactionResult redact(String input, Pattern pattern, String replacement) {
        Matcher matcher = pattern.matcher(input);
        int count = 0;
        StringBuilder sb = new StringBuilder();
        while (matcher.find()) {
            matcher.appendReplacement(sb, Matcher.quoteReplacement(replacement));
            count++;
        }
        matcher.appendTail(sb);
        return new RedactionResult(sb.toString(), count);
    }

    private record RedactionResult(String text, int count) {}
}
