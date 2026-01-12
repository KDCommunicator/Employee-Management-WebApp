package com.employeemanagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.Department;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    java.util.List<Department> findByManagerId(String managerId);
}
