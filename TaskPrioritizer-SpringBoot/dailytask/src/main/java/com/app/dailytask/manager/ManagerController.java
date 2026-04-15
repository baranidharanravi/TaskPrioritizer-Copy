package com.app.dailytask.manager;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.app.dailytask.dashboard.DashboardService;
import com.app.dailytask.dashboard.ProductivityService;
import com.app.dailytask.request.DelegationRequest;
import com.app.dailytask.request.DropRequest;
import com.app.dailytask.request.RequestService;
import com.app.dailytask.task.Task;
import com.app.dailytask.user.User;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manager")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('MANAGER')")
public class ManagerController {

	private static final String MESSAGE_KEY = "message";

	private final ManagerService managerService;
	private final RequestService requestService;
	private final DashboardService dashboardService;
	private final ProductivityService productivityService;

	public ManagerController(ManagerService managerService, RequestService requestService,
			DashboardService dashboardService, ProductivityService productivityService) {
		this.managerService = managerService;
		this.requestService = requestService;
		this.dashboardService = dashboardService;
		this.productivityService = productivityService;
	}

	@PostMapping("/tasks")
	public ResponseEntity<Task> createTask(@Valid @RequestBody CreateTaskDto dto,
			@AuthenticationPrincipal User manager) {
		Task task = new Task();
		task.setTitle(dto.getTitle());
		task.setDescription(dto.getDescription());
		task.setImpact(dto.getImpact());
		task.setDeadline(dto.getDeadline());
		return ResponseEntity.ok(managerService.createTask(task, manager));
	}

	@PostMapping("/tasks/{id}/assign")
	public ResponseEntity<Task> assignTask(@PathVariable Long id, @RequestBody Map<String, Long> body,
			@AuthenticationPrincipal User manager) {
		Long developerId = body.get("developerId");
		if (developerId == null)
			throw new IllegalArgumentException("developerId is required in request body");
		return ResponseEntity.ok(managerService.assignTask(id, developerId, manager));
	}

	@GetMapping("/tasks")
	public ResponseEntity<List<Task>> getTeamTasks(@AuthenticationPrincipal User manager) {
		return ResponseEntity.ok(managerService.getManagerTasks(manager));
	}

	@PostMapping("/delegations/{id}/approve")
	public ResponseEntity<Map<String, Object>> approveDelegation(@PathVariable Long id,
			@RequestBody Map<String, Boolean> body) {
		boolean approve = Boolean.TRUE.equals(body.get("approve"));
		DelegationRequest req = requestService.approveDelegation(id, approve);
		return ResponseEntity.ok(Map.of(MESSAGE_KEY, approve ? "Delegation approved" : "Delegation rejected", "requestId",
				req.getId(), "status", req.getStatus().name()));
	}

	@PostMapping("/drops/{id}/approve")
	public ResponseEntity<Map<String, Object>> approveDrop(@PathVariable Long id,
			@RequestBody Map<String, Boolean> body) {
		boolean approve = Boolean.TRUE.equals(body.get("approve"));
		DropRequest req = requestService.approveDrop(id, approve);
		return ResponseEntity.ok(Map.of(MESSAGE_KEY, approve ? "Drop approved" : "Drop rejected", "requestId",
				req.getId(), "status", req.getStatus().name()));
	}

	@GetMapping("/dashboard")
	public ResponseEntity<Map<String, Object>> getDashboard(@AuthenticationPrincipal User manager) {
		return ResponseEntity.ok(dashboardService.getManagerDashboard(manager));
	}

	@GetMapping("/pending-requests")
	public ResponseEntity<Map<String, Object>> getPendingRequests() {
		return ResponseEntity.ok(Map.of("delegations", requestService.getPendingDelegations(), "drops",
				requestService.getPendingDropRequests()));
	}

	@PostMapping("/developers")
	public ResponseEntity<Map<String, String>> addDeveloper(@RequestBody Map<String, Long> body,
			@AuthenticationPrincipal User manager) {
		Long developerId = body.get("developerId");
		if (developerId == null)
			throw new IllegalArgumentException("developerId is required");
		managerService.addDeveloperToTeam(manager, developerId);
		return ResponseEntity.ok(Map.of(MESSAGE_KEY, "Developer added to your team"));
	}

	@GetMapping("/developers")
	public ResponseEntity<List<User>> getMyDevelopers(@AuthenticationPrincipal User manager) {
		return ResponseEntity.ok(managerService.getMyDevelopers(manager));
	}

	@GetMapping("/productivity")
	public ResponseEntity<Map<String, Object>> getTeamProductivity(@RequestParam(defaultValue = "0") int weekOffset,
			@AuthenticationPrincipal User manager) {
		return ResponseEntity.ok(productivityService.getTeamProductivity(manager, weekOffset));
	}

	@GetMapping("/productivity/{developerId}")
	public ResponseEntity<Map<String, Object>> getDeveloperProductivity(@PathVariable Long developerId,
			@RequestParam(defaultValue = "4") int weeks, @AuthenticationPrincipal User manager) {
		int safeWeeks = Math.min(Math.max(weeks, 1), 12);
		return ResponseEntity
				.ok(productivityService.getDeveloperProductivityForManager(manager, developerId, safeWeeks));
	}
}
