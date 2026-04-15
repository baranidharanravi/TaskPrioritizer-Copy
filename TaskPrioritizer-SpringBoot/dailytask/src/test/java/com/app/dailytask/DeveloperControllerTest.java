package com.app.dailytask;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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
import com.app.dailytask.developer.DeveloperService;
import com.app.dailytask.enums.Quadrant;
import com.app.dailytask.enums.TaskStatus;
import com.app.dailytask.task.Task;
import com.app.dailytask.user.User;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
class DeveloperControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@MockBean
	private DeveloperService developerService;

	@MockBean
	private DashboardService dashboardService;

	@MockBean
	private ProductivityService productivityService;

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void getMyTasksSuccess() throws Exception {

		Mockito.when(developerService.getMyTasks(Mockito.any(User.class))).thenReturn(List.of(new Task(), new Task()));

		mockMvc.perform(get("/api/developer/tasks")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "MANAGER")
	void getMyTasksForbiddenForNonDeveloper() throws Exception {

		mockMvc.perform(get("/api/developer/tasks")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void updateStatusSuccess() throws Exception {

		Task task = new Task();
		task.setId(1L);

		Mockito.when(developerService.updateStatus(Mockito.eq(1L), Mockito.eq(TaskStatus.IN_PROGRESS),
				Mockito.anyString(), Mockito.any(User.class))).thenReturn(task);

		mockMvc.perform(patch("/api/developer/tasks/1/status").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("status", "IN_PROGRESS", "reason", "Started"))))
				.andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void updateStatusFailsStatusMissing() throws Exception {

		mockMvc.perform(patch("/api/developer/tasks/1/status").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("reason", "Missing status"))))
				.andExpect(status().isBadRequest());

		Mockito.verify(developerService, Mockito.never()).updateStatus(Mockito.anyLong(), Mockito.any(), Mockito.any(),
				Mockito.any());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void updateStatusFailsInvalidStatus() throws Exception {

		mockMvc.perform(patch("/api/developer/tasks/1/status").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("status", "INVALID"))))
				.andExpect(status().isBadRequest());

		Mockito.verify(developerService, Mockito.never()).updateStatus(Mockito.anyLong(), Mockito.any(), Mockito.any(),
				Mockito.any());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void overrideQuadrantFailsMissing() throws Exception {

		mockMvc.perform(patch("/api/developer/tasks/2/priority").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of()))).andExpect(status().isBadRequest());

		Mockito.verify(developerService, Mockito.never()).overrideQuadrant(Mockito.anyLong(), Mockito.any(),
				Mockito.any());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void overrideQuadrantFailsInvalid() throws Exception {

		mockMvc.perform(patch("/api/developer/tasks/2/priority").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("quadrant", "UNKNOWN"))))
				.andExpect(status().isBadRequest());

		Mockito.verify(developerService, Mockito.never()).overrideQuadrant(Mockito.anyLong(), Mockito.any(),
				Mockito.any());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void submitDelegationSuccess() throws Exception {
		Mockito.when(developerService.submitDelegation(Mockito.eq(3L), Mockito.anyString(), Mockito.any(User.class)))
				.thenReturn(null);

	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void submitDelegationFailsReasonMissing() throws Exception {

		mockMvc.perform(post("/api/developer/tasks/3/delegate").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of()))).andExpect(status().isBadRequest());

		Mockito.verify(developerService, Mockito.never()).submitDelegation(Mockito.anyLong(), Mockito.any(),
				Mockito.any());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void submitDropSuccess() throws Exception {
		Mockito.when(developerService.submitDrop(Mockito.eq(4L), Mockito.anyString(), Mockito.any(User.class)))
				.thenReturn(null);

		mockMvc.perform(post("/api/developer/tasks/4/drop").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of("reason", "Blocked")))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void submitDropFailsReasonMissing() throws Exception {

		mockMvc.perform(post("/api/developer/tasks/4/drop").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(Map.of()))).andExpect(status().isBadRequest());

		Mockito.verify(developerService, Mockito.never()).submitDrop(Mockito.anyLong(), Mockito.any(), Mockito.any());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void getDashboardSuccess() throws Exception {

		Mockito.when(dashboardService.getDeveloperDashboard(Mockito.any(User.class)))
				.thenReturn(Map.of("completedTasks", 5));

		mockMvc.perform(get("/api/developer/dashboard")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "DEVELOPER")
	void getMyProductivitySuccess() throws Exception {

		Mockito.when(productivityService.getDeveloperProductivity(Mockito.any(User.class), Mockito.eq(4)))
				.thenReturn(Map.of("efficiency", 85));

		mockMvc.perform(get("/api/developer/productivity")).andExpect(status().isOk());
	}
}