package com.app.dailytask;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.app.dailytask.auth.AuthService;
import com.app.dailytask.auth.FirstLoginResetRequest;
import com.app.dailytask.auth.LoginRequest;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthService authService;

    @Test
    void loginSuccess() throws Exception {

        LoginRequest request = new LoginRequest();
        request.setUsernameOrEmail("john@test.com");
        request.setPassword("password123");

        Mockito.when(authService.login("john@test.com", "password123"))
               .thenReturn(Map.of(
                       "token", "mock-jwt",
                       "username", "john",
                       "role", "MANAGER"
               ));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void loginInvalidInput() throws Exception {

        LoginRequest request = new LoginRequest();
        request.setUsernameOrEmail("");
        request.setPassword("");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void firstLoginResetSuccess() throws Exception {

        FirstLoginResetRequest request = new FirstLoginResetRequest();
        request.setUsernameOrEmail("john@test.com");
        request.setOldPassword("oldPassword123");
        request.setNewPassword("NewPassword@123");

        Mockito.doNothing().when(authService)
               .resetFirstLoginPassword(
                   "john@test.com",
                   "oldPassword123",
                   "NewPassword@123"
               );

        mockMvc.perform(post("/api/auth/first-login-reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }


    @Test
    void firstLoginResetInvalidInput() throws Exception {

        FirstLoginResetRequest request = new FirstLoginResetRequest();
        request.setUsernameOrEmail("");
        request.setOldPassword("");
        request.setNewPassword("");

        mockMvc.perform(post("/api/auth/first-login-reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
