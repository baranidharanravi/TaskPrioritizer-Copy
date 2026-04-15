package com.app.dailytask.manager;

import java.util.List;

import org.springframework.stereotype.Service;

import com.app.dailytask.enums.RoleName;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.exception.AccessDeniedException;
import com.app.dailytask.exception.DuplicateResourceException;
import com.app.dailytask.exception.ResourceNotFoundException;
import com.app.dailytask.task.Task;
import com.app.dailytask.task.TaskRepository;
import com.app.dailytask.task.TaskService;
import com.app.dailytask.user.User;
import com.app.dailytask.user.UserRepository;

@Service
public class ManagerService {

	private final TaskService taskService;
	private final TaskRepository taskRepository;
	private final UserRepository userRepository;
	private final ManagerDeveloperMapRepository managerDevMapRepo;

	public ManagerService(TaskService taskService, TaskRepository taskRepository, UserRepository userRepository,
			ManagerDeveloperMapRepository managerDevMapRepo) {
		this.taskService = taskService;
		this.taskRepository = taskRepository;
		this.userRepository = userRepository;
		this.managerDevMapRepo = managerDevMapRepo;
	}

	public Task createTask(Task task, User manager) {
		task.setCreatedBy(manager);
		task.setStatus(TaskStatus.CREATED);
		return taskService.computeAndSave(task);
	}

	public Task assignTask(Long taskId, Long developerId, User manager) {
		Task task = taskService.findById(taskId);
		if (!task.getCreatedBy().getId().equals(manager.getId())) {
			throw new AccessDeniedException("Access denied: task was not created by you");
		}
		User developer = userRepository.findById(developerId)
				.orElseThrow(() -> new ResourceNotFoundException("Developer not found: " + developerId));


		 if (!managerDevMapRepo.existsByManagerAndDeveloper(manager, developer)) {
		        throw new AccessDeniedException("Developer is not in your team");
		    }


		task.setAssignedTo(developer);
		taskService.recordAssignment(task, developer, manager);
		return taskService.save(task);
	}

	public List<Task> getManagerTasks(User manager) {
		return taskRepository.findByCreatedByAndDroppedFalse(manager);
	}

	public void addDeveloperToTeam(User manager, Long developerId) {
		User developer = userRepository.findById(developerId)
				.orElseThrow(() -> new ResourceNotFoundException("Developer not found: " + developerId));

		boolean isDeveloper = developer.getRoles().stream().anyMatch(r -> r.getName() == RoleName.ROLE_DEVELOPER);
		if (!isDeveloper) {
			throw new IllegalArgumentException("User " + developerId + " does not have ROLE_DEVELOPER");
		}
		if (managerDevMapRepo.findByManagerAndDeveloper(manager, developer).isPresent()) {
			throw new DuplicateResourceException("Developer is already in your team");
		}
		ManagerDeveloperMap map = new ManagerDeveloperMap();
		map.setManager(manager);
		map.setDeveloper(developer);
		managerDevMapRepo.save(map);
	}

	public List<User> getMyDevelopers(User manager) {
		return managerDevMapRepo.findByManager(manager).stream().map(ManagerDeveloperMap::getDeveloper)
				.toList();
	}
}
