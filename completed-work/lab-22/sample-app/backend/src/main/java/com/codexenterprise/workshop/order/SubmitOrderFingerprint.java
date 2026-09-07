package com.codexenterprise.workshop.order;

import org.springframework.stereotype.Component;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.stream.Collectors;

@Component
public class SubmitOrderFingerprint {

    public String fingerprint(SubmitOrderRequest request) {
        String canonicalLines = request.lines().stream()
                .sorted(Comparator.comparing(SubmitOrderLineRequest::itemId))
                .map(line -> line.itemId() + ":" + line.quantity())
                .collect(Collectors.joining("|"));
        return sha256(request.customerId() + "|" + request.priceListId() + "|" + canonicalLines);
    }

    private String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is not available.", ex);
        }
    }
}
