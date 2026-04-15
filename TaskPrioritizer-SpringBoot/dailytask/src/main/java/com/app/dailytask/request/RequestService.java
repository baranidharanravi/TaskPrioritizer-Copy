package com.app.dailytask.request;

import com.app.dailytask.enums.RequestStatus;
import com.app.dailytask.exception.DuplicateResourceException;
import com.app.dailytask.exception.ResourceNotFoundException;
import com.app.dailytask.task.Task;
import com.app.dailytask.task.TaskRepository;
import com.app.dailytask.user.User;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RequestService {

	private final DelegationRequestRepository delegationRepo;
	private final DropRequestRepository dropRepo;
	private final TaskRepository taskRepository;

	public RequestService(DelegationRequestRepository delegationRepo, DropRequestRepository dropRepo,
			TaskRepository taskRepository) {
		this.delegationRepo = delegationRepo;
		this.dropRepo = dropRepo;
		this.taskRepository = taskRepository;
	}

	public DelegationRequest submitDelegation(Task task, User requestedBy, String reason) {
		boolean alreadyPending = !delegationRepo.findByTaskIdAndStatus(task.getId(), RequestStatus.PENDING).isEmpty();
		if (alreadyPending) {
			throw new DuplicateResourceException("A pending delegation request already exists for this task");
		}
		DelegationRequest req = new DelegationRequest();
		req.setTask(task);
		req.setRequestedBy(requestedBy);
		req.setReason(reason);
		req.setStatus(RequestStatus.PENDING);
		return delegationRepo.save(req);
	}

	public DropRequest submitDrop(Task task, User requestedBy, String reason) {
		boolean alreadyPending = !dropRepo.findByTaskIdAndStatus(task.getId(), RequestStatus.PENDING).isEmpty();
		if (alreadyPending) {
			throw new DuplicateResourceException("A pending drop request already exists for this task");
		}
		DropRequest req = new DropRequest();
		req.setTask(task);
		req.setRequestedBy(requestedBy);
		req.setReason(reason);
		req.setStatus(RequestStatus.PENDING);
		return dropRepo.save(req);
	}

	public DelegationRequest approveDelegation(Long requestId, boolean approve) {
		DelegationRequest req = delegationRepo.findById(requestId)
				.orElseThrow(() -> new ResourceNotFoundException("Delegation request not found: " + requestId));
		if (req.getStatus() != RequestStatus.PENDING) {
			throw new IllegalStateException("Request already processed (status: " + req.getStatus() + ")");
		}
		req.setStatus(approve ? RequestStatus.APPROVED : RequestStatus.REJECTED);
		if (approve) {

			Task task = req.getTask();
			task.setAssignedTo(null);
			taskRepository.save(task);
		}
		return delegationRepo.save(req);
	}

	public DropRequest approveDrop(Long requestId, boolean approve) {
		DropRequest req = dropRepo.findById(requestId)
				.orElseThrow(() -> new ResourceNotFoundException("Drop request not found: " + requestId));
		if (req.getStatus() != RequestStatus.PENDING) {
			throw new IllegalStateException("Request already processed (status: " + req.getStatus() + ")");
		}
		req.setStatus(approve ? RequestStatus.APPROVED : RequestStatus.REJECTED);
		if (approve) {
			Task task = req.getTask();
			task.setDropped(true);
			task.setAssignedTo(null);
			taskRepository.save(task);
		}
		return dropRepo.save(req);
	}

	public List<DelegationRequest> getPendingDelegations() {
		return delegationRepo.findByStatus(RequestStatus.PENDING);
	}

	public List<DropRequest> getPendingDropRequests() {
		return dropRepo.findByStatus(RequestStatus.PENDING);
	}
}
