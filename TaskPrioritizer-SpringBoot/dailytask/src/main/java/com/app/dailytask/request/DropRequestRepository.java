package com.app.dailytask.request;

import com.app.dailytask.enums.RequestStatus;
import com.app.dailytask.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DropRequestRepository extends JpaRepository<DropRequest, Long> {
	List<DropRequest> findByStatus(RequestStatus status);

	List<DropRequest> findByTaskIdAndStatus(Long taskId, RequestStatus status);

	List<DropRequest> findByRequestedByAndStatus(User user, RequestStatus status);
}
