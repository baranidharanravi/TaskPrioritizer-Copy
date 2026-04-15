package com.app.dailytask.dashboard;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.app.dailytask.enums.Quadrant;
import com.app.dailytask.enums.RequestStatus;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.exception.AccessDeniedException;
import com.app.dailytask.exception.ResourceNotFoundException;
import com.app.dailytask.manager.ManagerDeveloperMap;
import com.app.dailytask.manager.ManagerDeveloperMapRepository;
import com.app.dailytask.request.DropRequestRepository;
import com.app.dailytask.task.Task;
import com.app.dailytask.task.TaskRepository;
import com.app.dailytask.task.TaskStatusHistory;
import com.app.dailytask.task.TaskStatusHistoryRepository;
import com.app.dailytask.user.User;
import com.app.dailytask.user.UserRepository;

@Service
public class ProductivityService {

	private static final String SCORE_KEY = "score";
	private static final String USERNAME_KEY = "username";
	private final TaskRepository taskRepository;
	private final TaskStatusHistoryRepository statusHistoryRepository;
	private final DropRequestRepository dropRequestRepository;
	private final ManagerDeveloperMapRepository managerDevMapRepo;
	private final UserRepository userRepository;

	public ProductivityService(TaskRepository taskRepository, TaskStatusHistoryRepository statusHistoryRepository,
			DropRequestRepository dropRequestRepository, ManagerDeveloperMapRepository managerDevMapRepo,
			UserRepository userRepository) {
		this.taskRepository = taskRepository;
		this.statusHistoryRepository = statusHistoryRepository;
		this.dropRequestRepository = dropRequestRepository;
		this.managerDevMapRepo = managerDevMapRepo;
		this.userRepository = userRepository;
	}

	public Map<String, Object> getDeveloperProductivity(User developer, int weeks) {
		List<Map<String, Object>> weeklyScores = new ArrayList<>();

		for (int offset = weeks - 1; offset >= 0; offset--) {
			weeklyScores.add(buildWeekScore(developer, offset));
		}

		double avg = weeklyScores.stream().mapToDouble(s -> (Double) s.get(SCORE_KEY)).average().orElse(0.0);

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("developerId", developer.getId());
		result.put(USERNAME_KEY, developer.getUsername());
		result.put("email", developer.getEmail());
		result.put("weeksAnalysed", weeks);
		result.put("averageScore", round(avg));
		result.put("averageGrade", getGrade(avg));
		result.put("trend", calculateTrend(weeklyScores));
		result.put("weeklyScores", weeklyScores);
		return result;
	}

	public Map<String, Object> getTeamProductivity(User manager, int weekOffset) {
		List<User> developers = managerDevMapRepo.findByManager(manager).stream().map(ManagerDeveloperMap::getDeveloper)
				.toList();

		LocalDate weekStart = LocalDate.now().with(DayOfWeek.MONDAY).minusWeeks(weekOffset);
		LocalDate weekEnd = weekStart.plusDays(6);

		List<Map<String, Object>> devScores = new ArrayList<>();
		for (User dev : developers) {
			Map<String, Object> score = buildWeekScore(dev, weekOffset);
			score.put("developerId", dev.getId());
			score.put(USERNAME_KEY, dev.getUsername());
			devScores.add(score);
		}

		devScores.sort((a, b) -> Double.compare((Double) b.get(SCORE_KEY), (Double) a.get(SCORE_KEY)));
		for (int i = 0; i < devScores.size(); i++) {
			devScores.get(i).put("rank", i + 1);
		}

		double teamAvg = devScores.stream().mapToDouble(s -> (Double) s.get(SCORE_KEY)).average().orElse(0.0);

		String topPerformer = devScores.isEmpty() ? "N/A" : (String) devScores.get(0).get(USERNAME_KEY);

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("weekStart", weekStart.toString());
		result.put("weekEnd", weekEnd.toString());
		result.put("weekOffset", weekOffset);
		result.put("developerCount", developers.size());
		result.put("teamAverageScore", round(teamAvg));
		result.put("teamAverageGrade", getGrade(teamAvg));
		result.put("topPerformer", topPerformer);
		result.put("developerScores", devScores);
		return result;
	}

	public Map<String, Object> getDeveloperProductivityForManager(User manager, Long developerId, int weeks) {
		User developer = userRepository.findById(developerId)
				.orElseThrow(() -> new ResourceNotFoundException("Developer not found: " + developerId));

		if (!managerDevMapRepo.existsByManagerAndDeveloper(manager, developer)) {
		    throw new AccessDeniedException("Developer is not in your team");
		}


		return getDeveloperProductivity(developer, weeks);
	}

	private Map<String, Object> buildWeekScore(User developer, int weekOffset) {
		LocalDate weekStart = LocalDate.now().with(DayOfWeek.MONDAY).minusWeeks(weekOffset);
		LocalDate weekEnd = weekStart.plusDays(6);
		LocalDateTime from = weekStart.atStartOfDay();
		LocalDateTime to = weekEnd.atTime(23, 59, 59);

		List<Task> allTasks = taskRepository.findByAssignedTo(developer);
		int totalAssigned = allTasks.size();

		List<TaskStatusHistory> completedRecords = statusHistoryRepository
				.findByChangedByAndNewStatusAndChangedAtBetween(developer, TaskStatus.COMPLETED, from, to);

		List<TaskStatusHistory> blockedRecords = statusHistoryRepository
				.findByChangedByAndNewStatusAndChangedAtBetween(developer, TaskStatus.BLOCKED, from, to);

		long droppedThisWeek = dropRequestRepository.findByRequestedByAndStatus(developer, RequestStatus.APPROVED)
				.stream().filter(r -> !r.getCreatedAt().isBefore(from) && !r.getCreatedAt().isAfter(to)).count();

		int completedCount = completedRecords.size();
		int blockedCount = blockedRecords.size();

		long onTimeCount = completedRecords.stream()
				.filter(h -> h.getTask().getDeadline() != null && !h.getChangedAt().isAfter(h.getTask().getDeadline()))
				.count();

		long highImpactCount = completedRecords.stream().filter(h -> h.getTask().getQuadrant() == Quadrant.Q1_DO_FIRST
				|| h.getTask().getQuadrant() == Quadrant.Q2_SCHEDULE).count();

		// completion Rate =max 50 pts
		// (completedThisWeek / totalAssigned) * 50
		
		// ontime Rate =max 30 pts
		// (onTimeCompletions / completedThisWeek) * 30
	
		// HighImpact Bonus = max 20 pts
		// (Q1+Q2 completions / completedThisWeek) * 20
		
		// BLOCKED occurrences= -5 pts each
		// Approved Drop requests= -10 pts each
	

		double c1 = totalAssigned > 0 ? ((double) completedCount / totalAssigned) * 50.0 : 0.0;
		double c2 = completedCount > 0 ? ((double) onTimeCount / completedCount) * 30.0 : 0.0;
		double c3 = completedCount > 0 ? ((double) highImpactCount / completedCount) * 20.0 : 0.0;
		double blockPenalty = blockedCount * 5.0;
		double dropPenalty = droppedThisWeek * 10.0;

		double raw = c1 + c2 + c3 - blockPenalty - dropPenalty;
		double score = Math.max(0.0, Math.min(100.0, raw));

		Map<String, Long> quadrantBreakdown = new LinkedHashMap<>();
		for (Quadrant q : Quadrant.values()) {
			Quadrant qf = q;
			long cnt = completedRecords.stream().filter(h -> h.getTask().getQuadrant() == qf).count();
			quadrantBreakdown.put(q.name(), cnt);
		}

		Map<String, Object> map = new LinkedHashMap<>();
		map.put("weekStart", weekStart.toString());
		map.put("weekEnd", weekEnd.toString());
		map.put(SCORE_KEY, round(score));
		map.put("grade", getGrade(score));
		map.put("totalAssignedTasks", totalAssigned);
		map.put("tasksCompletedThisWeek", completedCount);
		map.put("tasksCompletedOnTime", (int) onTimeCount);
		map.put("tasksCompletedLate", (int) (completedCount - onTimeCount));
		map.put("highImpactCompleted", (int) highImpactCount);
		map.put("blockedOccurrences", blockedCount);
		map.put("droppedThisWeek", (int) droppedThisWeek);
		map.put("completionRateScore", round(c1));
		map.put("onTimeRateScore", round(c2));
		map.put("qualityBonusScore", round(c3));
		map.put("penalties", round(blockPenalty + dropPenalty));
		map.put("quadrantBreakdown", quadrantBreakdown);
		return map;
	}

	private double round(double val) {
		return Math.round(val * 10.0) / 10.0;
	}

	private String getGrade(double score) {
		if (score >= 90)
			return "A+";
		if (score >= 80)
			return "A";
		if (score >= 70)
			return "B+";
		if (score >= 60)
			return "B";
		if (score >= 50)
			return "C";
		if (score >= 30)
			return "D";
		return "F";
	}

	private String calculateTrend(List<Map<String, Object>> weekly) {
		if (weekly.size() < 2)
			return "INSUFFICIENT_DATA";
		double oldest = (Double) weekly.get(0).get(SCORE_KEY);
		double latest = (Double) weekly.get(weekly.size() - 1).get(SCORE_KEY);
		double diff = latest - oldest;
		if (diff > 5)
			return "IMPROVING";
		if (diff < -5)
			return "DECLINING";
		return "STABLE";
	}
}