package com.app.dailytask.manager;

import com.app.dailytask.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ManagerDeveloperMapRepository extends JpaRepository<ManagerDeveloperMap, Long> {
	List<ManagerDeveloperMap> findByManager(User manager);

	List<ManagerDeveloperMap> findByDeveloper(User developer);

	Optional<ManagerDeveloperMap> findByManagerAndDeveloper(User manager, User developer);
	
	boolean existsByManagerAndDeveloper(User manager, User developer);

}
