package com.TaskManagement.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.TaskManagement.DTO.AuthenticationResponseDTO;
import com.TaskManagement.DTO.LoginRequestDTO;
import com.TaskManagement.DTO.RegisterRequestDTO;
import com.TaskManagement.Service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/userAuthentication")
@RequiredArgsConstructor
public class UserAuthenticationController {

	@Autowired
	private UserService userService;

	@PostMapping("/register")
	public ResponseEntity<String>register(@RequestBody RegisterRequestDTO dto){
		userService.register(dto);
		return ResponseEntity.ok("Register Successful");
	}

	@PostMapping("/login")
	public ResponseEntity<AuthenticationResponseDTO>login(@RequestBody LoginRequestDTO dto ){
		AuthenticationResponseDTO response = userService.login(dto);
		return ResponseEntity.ok(response);
	}

	@GetMapping("/welcome")
	public ResponseEntity<String>welcome(){
		return ResponseEntity.ok("Authentication working fine");
	}
}
