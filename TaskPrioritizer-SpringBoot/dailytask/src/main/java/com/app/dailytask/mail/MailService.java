package com.app.dailytask.mail;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {

    private final JavaMailSender mailSender;

    public MailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendCredentials(String to, String username, String tempPassword) {

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(to);
        msg.setSubject("Daily Task App – Your Account Credentials");

        msg.setText(
            "Hello " + username + ",\n\n"
            + "Your account has been created on Daily Task App.\n\n"
            + "------------------------------------\n"
            + "Username           : " + username + "\n"
            + "Temporary Password : " + tempPassword + "\n"
            + "------------------------------------\n\n"
            + "IMPORTANT:\n"
            + "Please log in using the temporary password and reset your password immediately.\n\n"
            + "Login URL:\n"
            + "https://api/auth/login\n\n"
            + "Regards,\n"
            + "Daily Task Admin Team"
        );

        mailSender.send(msg);
    }

    public void sendSimpleMail(String to, String subject, String body) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(to);
        msg.setSubject(subject);
        msg.setText(body);
        mailSender.send(msg);
    }
}