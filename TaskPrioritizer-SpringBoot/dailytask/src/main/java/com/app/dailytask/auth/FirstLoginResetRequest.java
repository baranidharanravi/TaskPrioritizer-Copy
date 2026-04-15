package com.app.dailytask.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class FirstLoginResetRequest {

	@NotBlank(message = "Username or email is required")
	private String usernameOrEmail;

	@NotBlank(message = "Old (temporary) password is required")
	private String oldPassword;

	@NotBlank(message = "New password is required")

	@Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^])[A-Za-z\\d@$!%*?&#^]{8,}$", message = "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character")

	private String newPassword;

	public String getUsernameOrEmail() {
		return usernameOrEmail;
	}

	public void setUsernameOrEmail(String usernameOrEmail) {
		this.usernameOrEmail = usernameOrEmail;
	}

	public String getOldPassword() {
		return oldPassword;
	}

	public void setOldPassword(String oldPassword) {
		this.oldPassword = oldPassword;
	}

	public String getNewPassword() {
		return newPassword;
	}

	public void setNewPassword(String newPassword) {
		this.newPassword = newPassword;
	}
}