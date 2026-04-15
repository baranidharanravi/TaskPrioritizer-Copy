package com.app.dailytask.auth;

import java.util.Map;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.app.dailytask.config.JwtUtil;
import com.app.dailytask.exception.AccessDeniedException;
import com.app.dailytask.exception.AuthenticationFailedException;
import com.app.dailytask.user.User;
import com.app.dailytask.user.UserRepository;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final BCryptPasswordEncoder passwordEncoder;
	private final JwtUtil jwtUtil;

	public AuthService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtUtil = jwtUtil;
	}

	public Map<String, Object> login(String usernameOrEmail, String password) {
		User user = userRepository.findByUsername(usernameOrEmail).or(() -> userRepository.findByEmail(usernameOrEmail))
				.orElseThrow(() -> new AuthenticationFailedException("Invalid credentials"));

		if (!user.isEnabled()) {
			throw new AccessDeniedException("Account is disabled. Contact admin.");
		}
		if (!passwordEncoder.matches(password, user.getPassword())) {
			throw new AuthenticationFailedException("Invalid credentials");
		}

		String role = user.getRoles().stream().findFirst().map(r -> r.getName().name()).orElse("UNKNOWN");

		String token = jwtUtil.generateToken(user.getId(), user.getUsername(), role);

		return Map.of("token", token, "userId", user.getId(), "username", user.getUsername(), "email", user.getEmail(),
				"role", role, "firstLogin", user.isFirstLogin());
	}

	public void resetFirstLoginPassword(String usernameOrEmail, String oldPassword, String newPassword) {
		User user = userRepository.findByUsername(usernameOrEmail).or(() -> userRepository.findByEmail(usernameOrEmail))
				.orElseThrow(() -> new AuthenticationFailedException("No account found for: " + usernameOrEmail));

		if (!user.isEnabled()) {
			throw new AccessDeniedException("Account is disabled. Contact admin.");
		}
		if (!user.isFirstLogin()) {
			throw new IllegalArgumentException("Temporary password has already been used. Please login normally.");
		}
		if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
			throw new AuthenticationFailedException("Temporary password is incorrect. Check the credentials email.");
		}
		if (oldPassword.equals(newPassword)) {
			throw new IllegalArgumentException("New password must be different from the temporary password.");
		}

		user.setPassword(passwordEncoder.encode(newPassword));
		user.setFirstLogin(false);
		userRepository.save(user);
	}
}