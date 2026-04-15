package com.app.dailytask.admin;

import com.app.dailytask.enums.RoleName;
import com.app.dailytask.user.Role;
import com.app.dailytask.user.RoleRepository;
import com.app.dailytask.user.User;
import com.app.dailytask.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class AdminSeeder implements CommandLineRunner {

	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final BCryptPasswordEncoder passwordEncoder;

	public AdminSeeder(UserRepository userRepository, RoleRepository roleRepository,
			BCryptPasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public void run(String... args) {
		seedRoles();
		seedSuperAdmin();
	}

	private void seedRoles() {
		for (RoleName roleName : RoleName.values()) {
			if (roleRepository.findByName(roleName).isEmpty()) {
				roleRepository.save(new Role(roleName));
			
			}
		}
	}

	private void seedSuperAdmin() {
		String adminUsername = System.getenv().getOrDefault("ADMIN_USERNAME", "superadmin");
		String adminEmail = System.getenv().getOrDefault("ADMIN_EMAIL", "admin@dailytask.com");
		String adminPassword = System.getenv().getOrDefault("ADMIN_PASSWORD", "Admin@1234");

		if (!userRepository.existsByUsername(adminUsername)) {
			Role adminRole = roleRepository.findByName(RoleName.ROLE_SUPER_ADMIN)
					.orElseThrow(() -> new RuntimeException("ROLE_SUPER_ADMIN not found – seeding failed"));

			User admin = new User();
			admin.setUsername(adminUsername);
			admin.setEmail(adminEmail);
			admin.setPassword(passwordEncoder.encode(adminPassword));
			admin.setEnabled(true);
			admin.setFirstLogin(false);
			admin.setRoles(Set.of(adminRole));
			userRepository.save(admin);
			
		}
	}
}
