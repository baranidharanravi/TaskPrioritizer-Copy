package com.app.dailytask.auth;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/login")
	public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request) {
		return ResponseEntity.ok(authService.login(request.getUsernameOrEmail(), request.getPassword()));
	}

	@PostMapping("/first-login-reset")
	public ResponseEntity<Map<String, String>> firstLoginReset(@Valid @RequestBody FirstLoginResetRequest request) {
		authService.resetFirstLoginPassword(request.getUsernameOrEmail(), request.getOldPassword(),
				request.getNewPassword());
		return ResponseEntity
				.ok(Map.of("message", "Password reset successfully. Please login with your new password."));
	}
}