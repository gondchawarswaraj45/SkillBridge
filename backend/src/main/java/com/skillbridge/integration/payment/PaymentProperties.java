package com.skillbridge.integration.payment;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "skillbridge.payment")
public class PaymentProperties {
    private String gateway = "sandbox";
    private String razorpayWebhookSecret = "dev_razorpay_webhook_secret";
    private String cashfreeWebhookSecret = "dev_cashfree_webhook_secret";
}
