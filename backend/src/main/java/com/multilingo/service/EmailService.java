package com.multilingo.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public boolean sendPasswordResetCode(String toEmail, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toEmail);
        message.setSubject("Your Multilingo password reset code");
        message.setText("Your password reset code is: " + code +
                "\n\nThis code expires in 15 minutes. If you didn't request this, you can safely ignore this email.");

        try {
            mailSender.send(message);
            return true;
        } catch (Exception e) {
            // Don't let a mail-server failure (e.g. SMTP blocked/unreachable on the
            // host) take down the whole request — the caller falls back to the
            // dev-mode code path when this returns false.
            log.warn("Failed to send password reset email to {}: {}", toEmail, e.getMessage());
            return false;
        }
    }

    public boolean sendRegistrationVerificationCode(String toEmail, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toEmail);
        message.setSubject("Your Multilingo registration verification code");
        message.setText("Welcome to MultiLingo!\n\nYour 6-digit registration verification code is: " + code +
                "\n\nThis code expires in 15 minutes. Please enter this code in the app to complete your account setup.");

        try {
            mailSender.send(message);
            return true;
        } catch (Exception e) {
            log.warn("Failed to send registration verification email to {}: {}", toEmail, e.getMessage());
            return false;
        }
    }
}