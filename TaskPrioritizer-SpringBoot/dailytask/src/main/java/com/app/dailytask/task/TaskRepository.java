package com.app.dailytask.task;

import com.app.dailytask.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

	List<Task> findByCreatedBy(User createdBy);

	List<Task> findByCreatedByAndDroppedFalse(User createdBy);

	List<Task> findByAssignedTo(User assignedTo);

	List<Task> findByAssignedToIn(List<User> users);

	List<Task> findByAssignedToInAndDroppedFalse(List<User> users);
}