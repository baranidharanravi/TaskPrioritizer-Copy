package com.app.dailytask.request;

import com.app.dailytask.enums.RequestStatus;
import com.app.dailytask.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DelegationRequestRepository extends JpaRepository<DelegationRequest, Long> {
	List<DelegationRequest> findByStatus(RequestStatus status);

	List<DelegationRequest> findByTaskIdAndStatus(Long taskId, RequestStatus status);

	List<DelegationRequest> findByRequestedByAndStatus(User user, RequestStatus status);
}
