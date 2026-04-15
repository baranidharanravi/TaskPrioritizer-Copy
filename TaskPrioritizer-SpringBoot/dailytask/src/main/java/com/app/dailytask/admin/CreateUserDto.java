package com.app.dailytask.admin;

import com.app.dailytask.enums.RoleName;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateUserDto {

	@NotBlank(message = "Username is required")
	private String username;

	@Email(message = "Valid email is required")
	@NotBlank(message = "Email is required")
	private String email;

	@NotNull(message = "Role is required (ROLE_MANAGER or ROLE_DEVELOPER)")
	private RoleName roleName;

	public String getUsername() {
		return username;
	}

	public void setUsername(String username) {
		this.username = username;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public RoleName getRoleName() {
		return roleName;
	}

	public void setRoleName(RoleName roleName) {
		this.roleName = roleName;
	}
}
