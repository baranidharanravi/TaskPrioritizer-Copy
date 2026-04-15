package com.app.dailytask.admin;

import com.app.dailytask.user.User;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ROLE_SUPER_ADMIN')")
public class AdminController {

	private final AdminService adminService;

	public AdminController(AdminService adminService) {
		this.adminService = adminService;
	}

	@PostMapping("/users")
	public ResponseEntity<User> createUser(@Valid @RequestBody CreateUserDto dto){
		return ResponseEntity.ok(adminService.createUser(dto.getUsername(), dto.getEmail(), dto.getRoleName()));
	}

	@GetMapping("/users")
	public ResponseEntity<List<User>> getAllUsers() {
		return ResponseEntity.ok(adminService.getAllUsers());
	}

	@PatchMapping("/users/{id}/enable")
	public ResponseEntity<Map<String, Object>> toggleEnable(@PathVariable Long id) {
		User user = adminService.toggleEnable(id);
		return ResponseEntity
				.ok(Map.of("userId", user.getId(), "username", user.getUsername(), "enabled", user.isEnabled()));
	}
}
