package com.TaskManagement.Controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.TaskManagement.Service.IntegrationService;

@RestController
@RequestMapping("/api/integrations")
public class IntegrationController {
	
	@Autowired
	private IntegrationService integrationService;

	
	@PostMapping("/github")
	public ResponseEntity<?>processGithubEvent(@RequestHeader("GitHub_Event") String event
			,@RequestBody Map<String,Object>payload){
		
		System.out.println("GitHub Event Received:" +event);
		integrationService.processGithubEvent(event.toUpperCase(), payload);
		return ResponseEntity.ok("GitHub Event Processed successfully");
	}
	
	
	@PostMapping("/jenkins")
	public ResponseEntity<?>processJenkinsEvent(@RequestBody Map<String,Object>payload){
		
		System.out.println("Jenkins Event Received");
		integrationService.processJenkinsEvent(payload);
		return ResponseEntity.ok("Jenkins Event Processed Successfully");
	}
	
	@PostMapping("/docker")
	public ResponseEntity<?>processDockerEvent(@RequestBody Map<String,Object>payload){
		System.out.println("Docker Event Received");
		integrationService.proceesDockerEvent(payload);
		return ResponseEntity.ok("Docker Event Processed Sucessfully");
	}
	
	@PostMapping("/commit")
	public ResponseEntity<?>handleCommit(@RequestParam String message,@RequestParam String author, @RequestParam(required = false) String issueKey){
		integrationService.handleCommitMessage(message, author, issueKey);
		return ResponseEntity.ok("Commit proceesed");
	}
	
	@PostMapping("/pullRequest")
	public ResponseEntity<?>handlePR(@RequestParam String title,@RequestParam String author, @RequestParam(required = false) String issueKey){
		integrationService.handlePullRequest(title, author, issueKey);
		return ResponseEntity.ok("PR Processed");
		
	}
	
	@GetMapping("/events")
    public ResponseEntity<?> getIntegrationEvents(@RequestParam(required = false) String issueKey) {
        // Return all events if no issueKey or 'ALL' is provided
        return ResponseEntity.ok(integrationService.getIntegrationEvents(issueKey));
    }

}
