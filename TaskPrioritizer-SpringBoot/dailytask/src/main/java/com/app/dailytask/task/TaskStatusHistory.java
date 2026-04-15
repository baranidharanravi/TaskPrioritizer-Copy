package com.app.dailytask.task;

import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.user.User;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "task_status_history")
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class TaskStatusHistory {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "task_id", nullable = false)
	@JsonIgnoreProperties({ "createdBy", "assignedTo", "hibernateLazyInitializer", "handler" })
	private Task task;

	@Enumerated(EnumType.STRING)
	private TaskStatus oldStatus;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private TaskStatus newStatus;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "changed_by")
	@JsonIgnoreProperties({ "roles", "hibernateLazyInitializer", "handler" })
	private User changedBy;

	private String reason;

	@Column(nullable = false, updatable = false)
	private LocalDateTime changedAt = LocalDateTime.now();

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Task getTask() {
		return task;
	}

	public void setTask(Task task) {
		this.task = task;
	}

	public TaskStatus getOldStatus() {
		return oldStatus;
	}

	public void setOldStatus(TaskStatus oldStatus) {
		this.oldStatus = oldStatus;
	}

	public TaskStatus getNewStatus() {
		return newStatus;
	}

	public void setNewStatus(TaskStatus newStatus) {
		this.newStatus = newStatus;
	}

	public User getChangedBy() {
		return changedBy;
	}

	public void setChangedBy(User changedBy) {
		this.changedBy = changedBy;
	}

	public String getReason() {
		return reason;
	}

	public void setReason(String reason) {
		this.reason = reason;
	}

	public LocalDateTime getChangedAt() {
		return changedAt;
	}

	public void setChangedAt(LocalDateTime changedAt) {
		this.changedAt = changedAt;
	}
}
