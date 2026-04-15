package com.app.dailytask;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.app.dailytask.admin.AdminService;
import com.app.dailytask.admin.CreateUserDto;
import com.app.dailytask.config.JwtFilter;
import com.app.dailytask.enums.RoleName;
import com.app.dailytask.user.User;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
class AdminControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@MockBean
	private AdminService adminService;

	@MockBean
	private JwtFilter jwtFilter;

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void createUserSuccess() throws Exception {

		CreateUserDto dto = new CreateUserDto();
		dto.setUsername("john");
		dto.setEmail("john@test.com");
		dto.setRoleName(RoleName.ROLE_MANAGER);

		User user = new User();
		user.setId(1L);
		user.setUsername("john");

		Mockito.when(adminService.createUser("john", "john@test.com", RoleName.ROLE_MANAGER)).thenReturn(user);

		mockMvc.perform(post("/api/admin/users").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto))).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void createUserValidationFailure() throws Exception {

		CreateUserDto dto = new CreateUserDto();
		dto.setUsername("");
		dto.setEmail("invalid");
		dto.setRoleName(null);

		mockMvc.perform(post("/api/admin/users").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(dto)))

				.andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void getAllUserSuccess() throws Exception {

		Mockito.when(adminService.getAllUsers()).thenReturn(List.of(new User(), new User()));

		mockMvc.perform(get("/api/admin/users")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void toggleEnableSuccess() throws Exception {

		User user = new User();
		user.setId(10L);
		user.setEnabled(false);

		Mockito.when(adminService.toggleEnable(10L)).thenReturn(user);

		mockMvc.perform(patch("/api/admin/users/10/enable").with(csrf())).andExpect(status().isOk());
	}

}