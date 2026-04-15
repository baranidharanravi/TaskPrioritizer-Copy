package com.app.dailytask.task;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskAssignmentHistoryRepository extends JpaRepository<TaskAssignmentHistory, Long> {
    List<TaskAssignmentHistory> findByTaskId(Long taskId);
}
