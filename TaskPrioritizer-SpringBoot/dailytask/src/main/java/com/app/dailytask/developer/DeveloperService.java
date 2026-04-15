package com.app.dailytask.developer;

import com.app.dailytask.enums.Quadrant;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.exception.AccessDeniedException;
import com.app.dailytask.request.DelegationRequest;
import com.app.dailytask.request.DropRequest;
import com.app.dailytask.request.RequestService;
import com.app.dailytask.task.Task;
import com.app.dailytask.task.TaskService;
import com.app.dailytask.user.User;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeveloperService {

	private final TaskService taskService;
	private final RequestService requestService;

	public DeveloperService(TaskService taskService, RequestService requestService) {
		this.taskService = taskService;
		this.requestService = requestService;
	}

	public List<Task> getMyTasks(User developer) {
		return taskService.findByAssignedTo(developer);
	}

	public Task updateStatus(Long taskId, TaskStatus newStatus, String reason, User developer) {
		Task task = taskService.findById(taskId);
		validateOwnership(task, developer);

		if (newStatus == TaskStatus.BLOCKED && (reason == null || reason.isBlank())) {
			throw new IllegalArgumentException("Reason is required when marking a task as BLOCKED");
		}
		TaskStatus oldStatus = task.getStatus();
		task.setStatus(newStatus);
		taskService.recordStatusChange(task, oldStatus, newStatus, developer, reason);
		return taskService.save(task);
	}

	public Task overrideQuadrant(Long taskId, Quadrant quadrant, User developer) {
		Task task = taskService.findById(taskId);
		validateOwnership(task, developer);
		task.setQuadrant(quadrant);
		task.setQuadrantOverridden(true);
		return taskService.save(task);
	}

	public DelegationRequest submitDelegation(Long taskId, String reason, User developer) {
		Task task = taskService.findById(taskId);
		validateOwnership(task, developer);
		return requestService.submitDelegation(task, developer, reason);
	}

	public DropRequest submitDrop(Long taskId, String reason, User developer) {
		Task task = taskService.findById(taskId);
		validateOwnership(task, developer);
		return requestService.submitDrop(task, developer, reason);
	}

	private void validateOwnership(Task task, User developer) {
		if (task.getAssignedTo() == null || !task.getAssignedTo().getId().equals(developer.getId())) {
			throw new AccessDeniedException("Access denied: this task is not assigned to you");
		}
	}
}
