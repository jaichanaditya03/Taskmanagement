package com.TaskManagement.Controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.TaskManagement.Entity.Board;
import com.TaskManagement.Entity.BoardCard;
import com.TaskManagement.Entity.BoardColumn;
import com.TaskManagement.Enum.Permission;
import com.TaskManagement.Security.PermissionService;
import com.TaskManagement.Service.BoardService;

import lombok.*;

@RestController
@RequestMapping("/api/boards")
@RequiredArgsConstructor

public class BoardController {

	@Autowired
	private BoardService boardService;
	
	@Autowired
	private PermissionService permissionService;

	@GetMapping
	public ResponseEntity<List<Board>> getAllBoards() {
		permissionService.requirePermission(Permission.BOARD_VIEW);
		return ResponseEntity.ok(boardService.getAllBoards());
	}

	@PostMapping("/create_board")
	public ResponseEntity<Board> createBoard(@RequestBody Board board) {
		permissionService.requirePermission(Permission.BOARD_CREATE);
		return ResponseEntity.ok(boardService.createBoard(board));
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Board> getBoardById(@PathVariable Long id) {
		permissionService.requirePermission(Permission.BOARD_VIEW);
	    return ResponseEntity.ok(
	        boardService.findById(id)
	            .orElseThrow(() -> new RuntimeException("Board not found"))
	    );
	}


	@GetMapping("/{id}/columns")
	public ResponseEntity<List<BoardColumn>> getBoardByColumn(@PathVariable Long id) {
		permissionService.requirePermission(Permission.BOARD_VIEW);
		return ResponseEntity.ok(boardService.getByColumn(id));
	}
	
	@PostMapping("/{id}/columns")
	public ResponseEntity<BoardColumn> addColumn(@PathVariable Long id, @RequestBody BoardColumn boardColumn) {
		permissionService.requirePermission(Permission.BOARD_EDIT);
		boardColumn.setBoard(boardService.findById(id).orElseThrow(() -> new RuntimeException("Board not found")));
		return ResponseEntity.ok(boardService.createColumn(boardColumn));
	}
	
	@PostMapping("/{id}/cards")
	public ResponseEntity<BoardCard> addCards(@PathVariable Long id, @RequestBody Map<String,Object> body) {
		permissionService.requirePermission(Permission.BOARD_EDIT);
		Long columnId = Long.valueOf(String.valueOf(body.get("columnId")));
		Long issueId = Long.valueOf(String.valueOf(body.get("issueId")));
		return ResponseEntity.ok(boardService.addIssueToBoard(id, columnId, issueId));
	}
	
	@PostMapping("/{id}/cards/{cardId}/move")
	public ResponseEntity<String>moveCards(@PathVariable Long id,
											@PathVariable Long cardId,
											@RequestBody Map<String,Object> body,
											@RequestHeader (value="Ex_user_mail",required=false) String user){
		permissionService.requirePermission(Permission.BOARD_EDIT);
		Long toColumnId = Long.valueOf(String.valueOf(body.get("toColumnId")));
		int toPosition = Integer.parseInt(String.valueOf(body.get("toPosition")));
		boardService.moveCard(cardId, cardId, toColumnId, toPosition, user);
		return ResponseEntity.ok("Moved");
	}
	
	@PostMapping("/{id}/columns/{columnId}/records")
	public ResponseEntity<String> recordColumn(@PathVariable Long id, @PathVariable Long columnId, @RequestBody List<Long> orderCardIds) {
		permissionService.requirePermission(Permission.BOARD_EDIT);
		boardService.recordColumn(id, columnId, orderCardIds);
		return ResponseEntity.ok("Column recorded");
	}
	
	@PostMapping("/sprints/{sprintId}/start")
	public ResponseEntity<String> startSprint(@PathVariable Long sprintId) {
		permissionService.requirePermission(Permission.SPRINT_START);
		boardService.startSprint(sprintId);
		return ResponseEntity.ok("Sprint started");
	}
	
	@PostMapping("/sprints/{sprintId}/complete")
	public ResponseEntity<String> completeSprint(@PathVariable Long sprintId) {
		permissionService.requirePermission(Permission.SPRINT_CLOSE);
		boardService.completeSprint(sprintId);
		return ResponseEntity.ok("Sprint completed");
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteBoard(@PathVariable Long id) {
		permissionService.requirePermission(Permission.BOARD_DELETE);
		boardService.deleteBoard(id);
		return ResponseEntity.ok("Board deleted successfully");
	}

	@GetMapping("/search")
	public ResponseEntity<List<Board>> searchBoards(@RequestParam("q") String query) {
		permissionService.requirePermission(Permission.BOARD_VIEW);
		List<Board> boards = boardService.getAllBoards();
		String q = query.toLowerCase();
		List<Board> filtered = boards.stream()
			.filter(b -> (b.getName() != null && b.getName().toLowerCase().contains(q)) ||
				(b.getBoardName() != null && b.getBoardName().toLowerCase().contains(q)) ||
				(b.getProjectKey() != null && b.getProjectKey().toLowerCase().contains(q)))
			.collect(Collectors.toList());
		return ResponseEntity.ok(filtered);
	}

	@GetMapping("/scrum")
	public ResponseEntity<List<Board>> getAllScrumBoards() {
        permissionService.requirePermission(Permission.BOARD_VIEW);
        return ResponseEntity.ok(boardService.getAllScrumBoards());
    }

}
