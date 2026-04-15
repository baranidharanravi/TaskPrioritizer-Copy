package com.app.dailytask.task;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.user.User;

public interface TaskStatusHistoryRepository extends JpaRepository<TaskStatusHistory, Long> {

	List<TaskStatusHistory> findByTaskId(Long taskId);

	List<TaskStatusHistory> findByChangedByAndNewStatusAndChangedAtBetween(User changedBy, TaskStatus newStatus,
			LocalDateTime start, LocalDateTime end);

	List<TaskStatusHistory> findByChangedByAndChangedAtBetween(User changedBy, LocalDateTime start, LocalDateTime end);
}