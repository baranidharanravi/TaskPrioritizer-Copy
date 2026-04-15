package com.app.dailytask.manager;

import com.app.dailytask.user.User;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "manager_developer_map", uniqueConstraints = @UniqueConstraint(columnNames = { "manager_id",
		"developer_id" }))
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class ManagerDeveloperMap {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "manager_id", nullable = false)
	@JsonIgnoreProperties({ "roles", "hibernateLazyInitializer", "handler" })
	private User manager;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "developer_id", nullable = false)
	@JsonIgnoreProperties({ "roles", "hibernateLazyInitializer", "handler" })
	private User developer;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public User getManager() {
		return manager;
	}

	public void setManager(User manager) {
		this.manager = manager;
	}

	public User getDeveloper() {
		return developer;
	}

	public void setDeveloper(User developer) {
		this.developer = developer;
	}
}
