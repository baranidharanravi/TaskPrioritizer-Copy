package com.app.dailytask.task;

import com.app.dailytask.enums.Impact;
import com.app.dailytask.enums.Quadrant;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.user.User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class TaskService {

	private final TaskRepository taskRepository;
	private final TaskStatusHistoryRepository statusHistoryRepository;
	private final TaskAssignmentHistoryRepository assignmentHistoryRepository;

	public TaskService(TaskRepository taskRepository, TaskStatusHistoryRepository statusHistoryRepository,
			TaskAssignmentHistoryRepository assignmentHistoryRepository) {
		this.taskRepository = taskRepository;
		this.statusHistoryRepository = statusHistoryRepository;
		this.assignmentHistoryRepository = assignmentHistoryRepository;
	}

	public Task computeAndSave(Task task) {
		computeEisenhower(task);
		return taskRepository.save(task);
	}

	// impact == HIGH = important = true
	// deadline within 24 hours or past = urgent = true
	public void computeEisenhower(Task task) {
		if (task.isQuadrantOverridden())
			return;

		boolean important = task.getImpact() == Impact.HIGH;
		boolean urgent = task.getDeadline() != null && !task.getDeadline().isAfter(LocalDateTime.now().plusHours(24));

		task.setImportant(important);
		task.setUrgent(urgent);
		task.setQuadrant(determineQuadrant(urgent, important));
	}

	public Quadrant determineQuadrant(boolean urgent, boolean important) {
		if (urgent && important)
			return Quadrant.Q1_DO_FIRST;
		else if (!urgent && important)
			return Quadrant.Q2_SCHEDULE;
		else if (urgent)
			return Quadrant.Q3_DELEGATE;
		return Quadrant.Q4_ELIMINATE;
	}

	public void recordStatusChange(Task task, TaskStatus oldStatus, TaskStatus newStatus, User changedBy,
			String reason) {
		TaskStatusHistory h = new TaskStatusHistory();
		h.setTask(task);
		h.setOldStatus(oldStatus);
		h.setNewStatus(newStatus);
		h.setChangedBy(changedBy);
		h.setReason(reason);
		statusHistoryRepository.save(h);
	}

	public void recordAssignment(Task task, User assignedTo, User assignedBy) {
		TaskAssignmentHistory h = new TaskAssignmentHistory();
		h.setTask(task);
		h.setAssignedTo(assignedTo);
		h.setAssignedBy(assignedBy);
		assignmentHistoryRepository.save(h);
	}

	public Task findById(Long id) {
		return taskRepository.findById(id).orElseThrow(() -> new RuntimeException("Task not found: " + id));
	}

	public List<Task> findByAssignedTo(User user) {
		return taskRepository.findByAssignedTo(user);
	}

	public List<Task> findByAssignedToIn(List<User> users) {
		if (users == null || users.isEmpty())
			return Collections.emptyList();
		return taskRepository.findByAssignedToIn(users);
	}

	public Task save(Task task) {
		return taskRepository.save(task);
	}
}
