package com.multilingo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetCode(String toEmail, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toEmail);
        message.setSubject("Your Multilingo password reset code");
        message.setText("Your password reset code is: " + code +
                "\n\nThis code expires in 15 minutes. If you didn't request this, you can safely ignore this email.");
        mailSender.send(message);
    }

    public void sendRegistrationVerificationCode(String toEmail, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toEmail);
        message.setSubject("Your Multilingo registration verification code");
        message.setText("Welcome to MultiLingo!\n\nYour 6-digit registration verification code is: " + code +
                "\n\nThis code expires in 15 minutes. Please enter this code in the app to complete your account setup.");
        mailSender.send(message);
    }
}
