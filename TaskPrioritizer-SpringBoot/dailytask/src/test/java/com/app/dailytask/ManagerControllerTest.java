package com.app.dailytask;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.app.dailytask.dashboard.DashboardService;
import com.app.dailytask.dashboard.ProductivityService;
import com.app.dailytask.enums.Impact;
import com.app.dailytask.manager.CreateTaskDto;
import com.app.dailytask.manager.ManagerService;
import com.app.dailytask.request.DelegationRequest;
import com.app.dailytask.request.DropRequest;
import com.app.dailytask.request.RequestService;
import com.app.dailytask.task.Task;
import com.app.dailytask.user.User;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
class ManagerControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@MockBean
	private ManagerService managerService;

	@MockBean
	private RequestService requestService;

	@MockBean
	private DashboardService dashboardService;

	@MockBean
	private ProductivityService productivityService;

	@Test
	@WithMockUser(roles = "MANAGER")
	void createTaskSuccess() throws Exception {

		CreateTaskDto dto = new CreateTaskDto();
		dto.setTitle("Design Module");
		dto.setDescription("Design the user module");
		dto.setImpact(Impact.HIGH);
		dto.setDeadline(LocalDateTime.now().plusDays(3));

		Task task = new Task();
		task.setTitle("Design Module");

		Mockito.when(managerService.createTask(Mockito.any(Task.class), Mockito.any(User.class))).thenReturn(task);

		mockMvc.perform(post("/api/manager/tasks").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void assignTaskSuccess() throws Exception {

		Task task = new Task();
		task.setId(1L);

		Mockito.when(managerService.assignTask(Mockito.eq(1L), Mockito.eq(2L), Mockito.any(User.class)))
				.thenReturn(task);

		mockMvc.perform(post("/api/manager/tasks/1/assign").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("developerId", 2L)))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getTeamTasksSuccess() throws Exception {

		Mockito.when(managerService.getManagerTasks(Mockito.any(User.class)))
				.thenReturn(List.of(new Task(), new Task()));

		mockMvc.perform(get("/api/manager/tasks")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void approveDelegationSuccess() throws Exception {

		DelegationRequest req = new DelegationRequest();
		req.setId(5L);

		Mockito.when(requestService.approveDelegation(5L, true)).thenReturn(req);

		mockMvc.perform(post("/api/manager/delegations/5/approve").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("approve", true)))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void approveDropSuccess() throws Exception {

		DropRequest req = new DropRequest();
		req.setId(6L);

		Mockito.when(requestService.approveDrop(6L, true)).thenReturn(req);

		mockMvc.perform(post("/api/manager/drops/6/approve").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("approve", true)))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getDashboardSuccess() throws Exception {

		Mockito.when(dashboardService.getManagerDashboard(Mockito.any(User.class)))
				.thenReturn(Map.of("totalTasks", 10));

		mockMvc.perform(get("/api/manager/dashboard")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getPendingRequestsSuccess() throws Exception {

		Mockito.when(requestService.getPendingDelegations()).thenReturn(List.of());

		Mockito.when(requestService.getPendingDropRequests()).thenReturn(List.of());

		mockMvc.perform(get("/api/manager/pending-requests")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void addDeveloperSuccess() throws Exception {

		Mockito.doNothing().when(managerService).addDeveloperToTeam(Mockito.any(User.class), Mockito.eq(3L));

		mockMvc.perform(post("/api/manager/developers").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("developerId", 3L)))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getMyDevelopersSuccess() throws Exception {

		Mockito.when(managerService.getMyDevelopers(Mockito.any(User.class)))
				.thenReturn(List.of(new User(), new User()));

		mockMvc.perform(get("/api/manager/developers")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getTeamProductivitySuccess() throws Exception {

		Mockito.when(productivityService.getTeamProductivity(Mockito.any(User.class), Mockito.eq(0)))
				.thenReturn(Map.of("score", 80));

		mockMvc.perform(get("/api/manager/productivity")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getDeveloperProductivitySuccess() throws Exception {

		Mockito.when(productivityService.getDeveloperProductivityForManager(Mockito.any(User.class), Mockito.eq(4L),
				Mockito.eq(4))).thenReturn(Map.of("efficiency", 90));

		mockMvc.perform(get("/api/manager/productivity/4")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void createTaskWithTitleMissing() throws Exception {

		CreateTaskDto dto = new CreateTaskDto();
		dto.setTitle("");
		dto.setDescription("Task description");
		dto.setImpact(Impact.HIGH);
		dto.setDeadline(LocalDateTime.now().plusDays(2));

		mockMvc.perform(post("/api/manager/tasks").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto))).andExpect(status().isBadRequest());

		Mockito.verify(managerService, Mockito.never()).createTask(Mockito.any(), Mockito.any());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void createTaskWithImpactMissing() throws Exception {

		CreateTaskDto dto = new CreateTaskDto();
		dto.setTitle("Test Task");
		dto.setDescription("Task description");
		dto.setImpact(null);
		dto.setDeadline(LocalDateTime.now().plusDays(2));

		mockMvc.perform(post("/api/manager/tasks").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto))).andExpect(status().isBadRequest());

		Mockito.verify(managerService, Mockito.never()).createTask(Mockito.any(), Mockito.any());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void createTaskWithDeadlineMissing() throws Exception {

		CreateTaskDto dto = new CreateTaskDto();
		dto.setTitle("Test Task");
		dto.setDescription("Task description");
		dto.setImpact(Impact.LOW);
		dto.setDeadline(null);

		mockMvc.perform(post("/api/manager/tasks").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto))).andExpect(status().isBadRequest());

		Mockito.verify(managerService, Mockito.never()).createTask(Mockito.any(), Mockito.any());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void createTaskWithAllMandatoryFieldsMissing() throws Exception {

		CreateTaskDto dto = new CreateTaskDto();
		dto.setTitle("");
		dto.setImpact(null);
		dto.setDeadline(null);

		mockMvc.perform(post("/api/manager/tasks").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto))).andExpect(status().isBadRequest());

		Mockito.verify(managerService, Mockito.never()).createTask(Mockito.any(), Mockito.any());
	}

}
