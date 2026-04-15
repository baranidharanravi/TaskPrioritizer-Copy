package com.app.dailytask.developer;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.app.dailytask.dashboard.DashboardService;
import com.app.dailytask.dashboard.ProductivityService;
import com.app.dailytask.enums.Quadrant;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.task.Task;
import com.app.dailytask.user.User;

@RestController
@RequestMapping("/api/developer")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('DEVELOPER')")
public class DeveloperController {


	private static final String REASON_KEY = "reason";
	private final DeveloperService developerService;
	private final DashboardService dashboardService;
	private final ProductivityService productivityService;

	public DeveloperController(DeveloperService developerService, DashboardService dashboardService,
			ProductivityService productivityService) {
		this.developerService = developerService;
		this.dashboardService = dashboardService;
		this.productivityService = productivityService;
	}

	@GetMapping("/tasks")
	public ResponseEntity<List<Task>> getMyTasks(@AuthenticationPrincipal User developer) {
		return ResponseEntity.ok(developerService.getMyTasks(developer));
	}

	@PatchMapping("/tasks/{id}/status")
	public ResponseEntity<Task> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body,
			@AuthenticationPrincipal User developer) {
		String statusStr = body.get("status");
		if (statusStr == null || statusStr.isBlank())
			throw new IllegalArgumentException("status is required");
		TaskStatus status;
		try {
			status = TaskStatus.valueOf(statusStr.toUpperCase());
		} catch (IllegalArgumentException e) {
			throw new IllegalArgumentException("Invalid status: " + statusStr);
		}
		return ResponseEntity.ok(developerService.updateStatus(id, status, body.get(REASON_KEY), developer));
	}

	@PatchMapping("/tasks/{id}/priority")
	public ResponseEntity<Task> overrideQuadrant(@PathVariable Long id, @RequestBody Map<String, String> body,
			@AuthenticationPrincipal User developer) {
		String qStr = body.get("quadrant");
		if (qStr == null || qStr.isBlank())
			throw new IllegalArgumentException("quadrant is required");
		Quadrant quadrant;
		try {
			quadrant = Quadrant.valueOf(qStr.toUpperCase());
		} catch (IllegalArgumentException e) {
			throw new IllegalArgumentException("Invalid quadrant: " + qStr);
		}
		return ResponseEntity.ok(developerService.overrideQuadrant(id, quadrant, developer));
	}

	@PostMapping("/tasks/{id}/delegate")
	public ResponseEntity<Map<String, String>> submitDelegation(@PathVariable Long id,
			@RequestBody Map<String, String> body, @AuthenticationPrincipal User developer) {
		String reason = body.get(REASON_KEY);
		if (reason == null || reason.isBlank())
			throw new IllegalArgumentException("reason is required");
		developerService.submitDelegation(id, reason, developer);
		return ResponseEntity.ok(Map.of("message", "Delegation request submitted successfully"));
	}

	@PostMapping("/tasks/{id}/drop")
	public ResponseEntity<Map<String, String>> submitDrop(@PathVariable Long id, @RequestBody Map<String, String> body,
			@AuthenticationPrincipal User developer) {
		String reason = body.get(REASON_KEY);
		if (reason == null || reason.isBlank())
			throw new IllegalArgumentException("reason is required");
		developerService.submitDrop(id, reason, developer);
		return ResponseEntity.ok(Map.of("message", "Drop request submitted successfully"));
	}

	@GetMapping("/dashboard")
	public ResponseEntity<Map<String, Object>> getDashboard(@AuthenticationPrincipal User developer) {
		return ResponseEntity.ok(dashboardService.getDeveloperDashboard(developer));
	}

	@GetMapping("/productivity")
	public ResponseEntity<Map<String, Object>> getMyProductivity(@RequestParam(defaultValue = "4") int weeks,
			@AuthenticationPrincipal User developer) {
		int safeWeeks = Math.min(Math.max(weeks, 1), 12);
		return ResponseEntity.ok(productivityService.getDeveloperProductivity(developer, safeWeeks));
	}

}
