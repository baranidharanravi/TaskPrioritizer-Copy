package com.app.dailytask.manager;

import com.app.dailytask.enums.Impact;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class CreateTaskDto {

	@NotBlank(message = "Task title is required")
	private String title;

	private String description;

	@NotNull(message = "Impact (HIGH or LOW) is required")
	private Impact impact;

	@NotNull(message = "Deadline is required")
	private LocalDateTime deadline;

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public Impact getImpact() {
		return impact;
	}

	public void setImpact(Impact impact) {
		this.impact = impact;
	}

	public LocalDateTime getDeadline() {
		return deadline;
	}

	public void setDeadline(LocalDateTime deadline) {
		this.deadline = deadline;
	}
}
