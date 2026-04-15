package com.app.dailytask.dashboard;

import com.app.dailytask.enums.RequestStatus;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.manager.ManagerDeveloperMap;
import com.app.dailytask.manager.ManagerDeveloperMapRepository;
import com.app.dailytask.request.DelegationRequestRepository;
import com.app.dailytask.request.DropRequestRepository;
import com.app.dailytask.task.Task;
import com.app.dailytask.task.TaskRepository;
import com.app.dailytask.user.User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

	private final TaskRepository taskRepository;
	private final ManagerDeveloperMapRepository managerDevMapRepo;
	private final DelegationRequestRepository delegationRepo;
	private final DropRequestRepository dropRepo;

	public DashboardService(TaskRepository taskRepository, ManagerDeveloperMapRepository managerDevMapRepo,
			DelegationRequestRepository delegationRepo, DropRequestRepository dropRepo) {
		this.taskRepository = taskRepository;
		this.managerDevMapRepo = managerDevMapRepo;
		this.delegationRepo = delegationRepo;
		this.dropRepo = dropRepo;
	}

	public Map<String, Object> getManagerDashboard(User manager) {
		List<User> developers = managerDevMapRepo.findByManager(manager).stream().map(ManagerDeveloperMap::getDeveloper)
				.toList();

		List<Task> tasks = developers.isEmpty() ? Collections.emptyList()
				: taskRepository.findByAssignedToIn(developers);

		long total = tasks.size();
		long completed = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
		long inProgress = tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
		long blocked = tasks.stream().filter(t -> t.getStatus() == TaskStatus.BLOCKED).count();
		long dropped = tasks.stream().filter(Task::isDropped).count();
		long overdue = tasks.stream()
				.filter(t -> t.getDeadline() != null && t.getDeadline().isBefore(LocalDateTime.now())
						&& t.getStatus() != TaskStatus.COMPLETED && !t.isDropped())
				.count();

		long pendingDelegations = delegationRepo.findByStatus(RequestStatus.PENDING).stream()
				.filter(r -> developers.contains(r.getRequestedBy())).count();
		long pendingDrops = dropRepo.findByStatus(RequestStatus.PENDING).stream()
				.filter(r -> developers.contains(r.getRequestedBy())).count();

		Map<String, Object> dash = new HashMap<>();
		dash.put("totalTasks", total);
		dash.put("completedTasks", completed);
		dash.put("inProgressTasks", inProgress);
		dash.put("blockedTasks", blocked);
		dash.put("droppedTasks", dropped);
		dash.put("overdueTasks", overdue);
		dash.put("pendingDelegationRequests", pendingDelegations);
		dash.put("pendingDropRequests", pendingDrops);
		dash.put("developerCount", developers.size());
		return dash;
	}

	public Map<String, Object> getDeveloperDashboard(User developer) {
		List<Task> tasks = taskRepository.findByAssignedTo(developer);

		Map<String, Long> byStatus = tasks.stream()
				.collect(Collectors.groupingBy(t -> t.getStatus().name(), Collectors.counting()));

		Map<String, Long> byQuadrant = tasks.stream().filter(t -> t.getQuadrant() != null)
				.collect(Collectors.groupingBy(t -> t.getQuadrant().name(), Collectors.counting()));

		long overdue = tasks.stream()
				.filter(t -> t.getDeadline() != null && t.getDeadline().isBefore(LocalDateTime.now())
						&& t.getStatus() != TaskStatus.COMPLETED && !t.isDropped())
				.count();

		Map<String, Object> dash = new HashMap<>();
		dash.put("totalTasks", tasks.size());
		dash.put("byStatus", byStatus);
		dash.put("byQuadrant", byQuadrant);
		dash.put("overdueTasks", overdue);
		return dash;
	}
}
