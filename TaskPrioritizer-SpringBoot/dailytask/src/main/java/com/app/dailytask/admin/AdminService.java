package com.app.dailytask.admin;


import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.app.dailytask.enums.RoleName;
import com.app.dailytask.exception.DuplicateResourceException;
import com.app.dailytask.exception.ResourceNotFoundException;
import com.app.dailytask.mail.MailService;
import com.app.dailytask.user.Role;
import com.app.dailytask.user.RoleRepository;
import com.app.dailytask.user.User;
import com.app.dailytask.user.UserRepository;

@Service
public class AdminService {

	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final BCryptPasswordEncoder passwordEncoder;
	private final MailService mailService;

	public AdminService(UserRepository userRepository, RoleRepository roleRepository,
			BCryptPasswordEncoder passwordEncoder, MailService mailService) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.passwordEncoder = passwordEncoder;
		this.mailService = mailService;
	}

	public User createUser(String username, String email, RoleName roleName) {
		if (userRepository.existsByUsername(username)) {
			throw new DuplicateResourceException("Username already exists: " + username);
		}
		if (userRepository.existsByEmail(email)) {
			throw new DuplicateResourceException("Email already exists: " + email);
		}
		if (roleName == RoleName.ROLE_SUPER_ADMIN) {
			throw new com.app.dailytask.exception.AccessDeniedException("Cannot create SUPER_ADMIN via this endpoint");
		}

		String tempPassword = UUID.randomUUID().toString().replace("-", "").substring(0, 10);
		Role role = roleRepository.findByName(roleName)
				.orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName));

		User user = new User();
		user.setUsername(username);
		user.setEmail(email);
		user.setPassword(passwordEncoder.encode(tempPassword));
		user.setEnabled(true);
		user.setFirstLogin(true);
		user.setRoles(Set.of(role));

		User saved = userRepository.save(user);

		try {
			mailService.sendCredentials(email, username, tempPassword);
		} catch (Exception e) {
			e.printStackTrace();
		}
		return saved;
	}

	public List<User> getAllUsers() {
		return userRepository.findAll();
	}

	public User toggleEnable(Long userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
		user.setEnabled(!user.isEnabled());
		return userRepository.save(user);
	}
}
